import { getSupabaseAdmin } from '../config/supabase.js';

/**
 * Who already owns which photos, outright.
 *
 * Deliberately its own module rather than living in `purchaseController`:
 * checkout needs this to price an order, and `purchaseController` already
 * imports from `stripeController`, so putting it there would close an import
 * cycle between the two.
 *
 * "Outright" is the whole distinction. A `photo_purchases` row with a null
 * `expires_at` was bought or unlocked with a credit and is theirs for good, so
 * charging again would be selling the same file twice. A row with a deadline
 * came from an express order — that bought a download window, not the
 * photograph — so it confers nothing here, whether it is still open or long
 * lapsed. That is what keeps express a rental and a purchase a purchase.
 */

/** Which of `photoIds` the caller owns permanently. */
export async function listOwnedPhotoIds(env, photoIds, { userId = null, email = null } = {}) {
  const ids = (photoIds || []).filter(Boolean);
  if (!ids.length || (!userId && !email)) return [];

  const supabase = getSupabaseAdmin(env);
  let query = supabase
    .from('photo_purchases')
    .select('photo_id')
    .in('photo_id', ids)
    .is('expires_at', null);

  query = userId ? query.eq('user_id', userId) : query.eq('email', String(email).toLowerCase());

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return [...new Set((data || []).map((row) => row.photo_id))];
}

/** Every photo in one gallery the caller owns permanently. */
export async function listOwnedInGallery(env, galleryId, { userId = null, email = null } = {}) {
  if (!galleryId || (!userId && !email)) return [];

  const supabase = getSupabaseAdmin(env);
  let query = supabase
    .from('photo_purchases')
    .select('photo_id, photos!inner(gallery_id)')
    .eq('photos.gallery_id', galleryId)
    .is('expires_at', null);

  query = userId ? query.eq('user_id', userId) : query.eq('email', String(email).toLowerCase());

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return [...new Set((data || []).map((row) => row.photo_id))];
}
