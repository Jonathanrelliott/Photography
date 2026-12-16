import { getSupabaseAdmin } from '../config/supabase.js';

export async function listFavorites(env, userId, galleryId) {
  const supabase = getSupabaseAdmin(env);
  let query = supabase
    .from('photo_favorites')
    .select('photo_id, photos!inner(gallery_id)')
    .eq('user_id', userId);

  if (galleryId) {
    query = query.eq('photos.gallery_id', galleryId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []).map((row) => row.photo_id);
}

export async function addFavorite(env, userId, photoId) {
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase
    .from('photo_favorites')
    .upsert({ user_id: userId, photo_id: photoId }, { onConflict: 'user_id,photo_id' });
  if (error) throw new Error(error.message);
  return { favorited: true };
}

export async function removeFavorite(env, userId, photoId) {
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase
    .from('photo_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('photo_id', photoId);
  if (error) throw new Error(error.message);
  return { favorited: false };
}
