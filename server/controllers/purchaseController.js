import { getSupabaseAdmin } from '../config/supabase.js';
import { createArchiveDownloadUrl } from './storageController.js';
import { authorizePhotoDownload } from './galleryController.js';
import { listOwnedPhotoIds } from './ownershipController.js';
import { reconcilePurchase, sendAccountDownloadEmail, sendDownloadReadyEmail } from './stripeController.js';

const PHOTO_FIELDS = 'id, filename, preview_url, gallery_id, player_name, team_name, created_at';

function httpError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * A purchase still entitling its buyer to what they paid for. A partially
 * refunded order counts: the client kept part of it (Refund Policy §9), so
 * revoking the whole thing over a partial refund would be wrong.
 */
function isActive(purchase) {
  return purchase.status === 'paid' || purchase.status === 'partially_refunded';
}

/**
 * True once an express order's 24-hour window has closed. Only express orders
 * carry an `expires_at`; everything else is permanent, so a null deadline can
 * never expire.
 */
function hasExpired(purchase) {
  return !!purchase.expires_at && new Date(purchase.expires_at) <= new Date();
}

/** Both ways an express order can run out, as one guard. */
function assertDownloadable(purchase) {
  if (!isActive(purchase)) throw httpError('This purchase is not completed yet.', 402);

  if (hasExpired(purchase)) {
    const err = httpError(
      'The download window for this order has closed. Get in touch and we can help.',
      410
    );
    err.code = 'download_window_closed';
    throw err;
  }
}

/**
 * Spends `count` downloads from an order's budget, atomically. Orders with no
 * limit (everything except a guest express order) still get counted, they are
 * simply never refused.
 */
async function consumeDownloads(env, purchase, count = 1) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .rpc('consume_purchase_downloads', { p_purchase_id: purchase.id, p_count: count })
    .single();

  if (error) throw new Error(error.message);

  if (!data?.allowed) {
    const err = httpError(
      `This order allows ${purchase.download_limit} download${purchase.download_limit === 1 ? '' : 's'} and they have all been used. Get in touch and we can help.`,
      403
    );
    err.code = 'download_budget_spent';
    err.remaining = data?.remaining ?? 0;
    throw err;
  }

  return data;
}

/** Hands downloads back when the file could not be produced after all. */
async function releaseDownloads(env, purchase, count = 1) {
  const supabase = getSupabaseAdmin(env);
  await supabase
    .rpc('release_purchase_downloads', { p_purchase_id: purchase.id, p_count: count })
    .catch(() => {});
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));
}

/** Constant-time compare so the access token can't be probed byte by byte. */
function tokensMatch(a, b) {
  const left = String(a || '');
  const right = String(b || '');
  if (!left || !right || left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}

/**
 * The purchase-id itself is a v4 UUID (unguessable in practice), but the
 * emailed link also carries a separate token, so a leaked order reference on
 * its own (a receipt, a support ticket) never grants downloads. A signed-in
 * buyer who owns the purchase, or an admin, gets in without the token.
 */
export async function loadPurchase(env, purchaseId, { token = null, userId = null, isAdmin = false } = {}) {
  if (!isUuid(purchaseId)) throw httpError('Purchase not found', 404);

  const supabase = getSupabaseAdmin(env);
  const { data: purchase, error } = await supabase
    .from('purchases')
    .select('*')
    .eq('id', purchaseId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!purchase) throw httpError('Purchase not found', 404);

  const owns = !!userId && purchase.user_id === userId;
  if (!isAdmin && !owns && !tokensMatch(token, purchase.access_token)) {
    throw httpError('This download link is not valid. Check the link in your receipt email.', 403);
  }

  return purchase;
}

/**
 * The gallery behind a receipt, including its surface-protection settings.
 *
 * An express order rents a download window rather than selling the photos,
 * so the receipt's own previews are treated like any other unpaid view of
 * that gallery: marked and screenshot-guarded, on the gallery's own
 * settings, for as long as the rental is what's being shown.
 *
 * The watermark columns arrived in migration 025 and `watermark_hide_for_admin`
 * only in 026, which isn't live everywhere — so a missing column falls back to
 * the plain select rather than failing the whole receipt over decoration.
 */
async function loadReceiptGallery(supabase, galleryId) {
  const BASE = 'id, title, slug, cover_preview_url';
  const PROTECTION = `${BASE}, watermark_enabled, watermark_text, watermark_style,
    watermark_opacity, watermark_scale, watermark_rotation, watermark_color,
    watermark_identify_viewer, watermark_hide_for_owner, capture_guard_enabled`;

  const attempt = (fields) => supabase
    .from('galleries')
    .select(fields)
    .eq('id', galleryId)
    .maybeSingle();

  const withProtection = await attempt(PROTECTION);
  if (!withProtection.error) return withProtection.data;

  console.error('[purchases] gallery protection columns unavailable:', withProtection.error.message);
  const { data } = await attempt(BASE);
  return data;
}

/** Everything the delivery page renders, plus a late-webhook reconcile. */
export async function getPurchaseDetail(env, purchaseId, options = {}) {
  const supabase = getSupabaseAdmin(env);
  let purchase = await loadPurchase(env, purchaseId, options);

  if (purchase.status === 'pending') {
    purchase = await reconcilePurchase(env, purchase);
  }

  const [{ data: items }, { data: creditRows }, gallery] = await Promise.all([
    supabase
      .from('purchase_items')
      .select(`photo_id, created_at, photos(${PHOTO_FIELDS})`)
      .eq('purchase_id', purchase.id),
    supabase
      .from('photo_purchases')
      .select(`photo_id, source, created_at, photos(${PHOTO_FIELDS}, galleries(id, title, slug))`)
      .eq('purchase_id', purchase.id)
      .order('created_at', { ascending: false }),
    purchase.gallery_id ? loadReceiptGallery(supabase, purchase.gallery_id) : Promise.resolve(null),
  ]);

  const directPhotos = (items || []).map((item) => item.photos).filter(Boolean);
  const creditedPhotos = (creditRows || []).map((row) => row.photos).filter(Boolean);
  const photos = [...new Map([...directPhotos, ...creditedPhotos].map((photo) => [photo.id, photo])).values()];

  // A guest bundle buys N downloads out of the gallery it was bought from —
  // the picker needs the gallery's photos (previews only, watermarked).
  let selectable = [];
  const remaining = Math.max((purchase.credits_granted || 0) - (purchase.credits_used || 0), 0);
  if (isActive(purchase) && !purchase.credited_to_balance && remaining > 0 && purchase.gallery_id) {
    const { data: galleryPhotos } = await supabase
      .from('photos')
      .select(PHOTO_FIELDS)
      .eq('gallery_id', purchase.gallery_id)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    const claimed = new Set(photos.map((p) => p.id));
    selectable = (galleryPhotos || []).filter((p) => !claimed.has(p.id));
  }

  return {
    purchase: publicPurchase(purchase),
    photos,
    selectable,
    gallery,
    creditsRemaining: purchase.credited_to_balance ? 0 : remaining,
    // The page renders a countdown from this rather than recomputing the rule.
    expiresAt: purchase.expires_at || null,
    expired: hasExpired(purchase),
    downloadLimit: purchase.download_limit ?? null,
    downloadsUsed: purchase.download_count || 0,
    downloadsRemaining: purchase.download_limit == null
      ? null
      : Math.max(purchase.download_limit - (purchase.download_count || 0), 0),
  };
}

/** Never leak the access token back out to a caller who used a session. */
function publicPurchase(purchase) {
  const { access_token, metadata, ...rest } = purchase;
  void access_token;
  void metadata;
  return rest;
}

/**
 * Every photo an order entitles, authorized in one go, for the "download
 * everything" button on the receipt.
 *
 * The general ZIP endpoint can't serve this: it identifies the caller from a
 * Supabase session, and a guest buying without an account has none. Here the
 * purchase's access token is the credential, exactly as it is for a
 * single-photo download from the same page.
 */
export async function authorizePurchaseZip(env, purchaseId, options = {}) {
  const supabase = getSupabaseAdmin(env);
  const purchase = await loadPurchase(env, purchaseId, options);

  assertDownloadable(purchase);

  // Both halves of what an order entitles, exactly as the receipt page shows
  // them: `purchase_items` for photos the order bought directly, and
  // `photo_purchases` for the ones its credits were later spent on. Reading
  // only the first meant "Download all as ZIP" on a bundle receipt — where
  // every photo arrives through a credit — reported that the order had no
  // files, while the page above the button listed them.
  const [{ data: items }, { data: credited }] = await Promise.all([
    supabase
      .from('purchase_items')
      .select('photos(id, archive_key, filename)')
      .eq('purchase_id', purchase.id),
    supabase
      .from('photo_purchases')
      .select('photos(id, archive_key, filename)')
      .eq('purchase_id', purchase.id),
  ]);

  const photos = [
    ...new Map(
      [...(items || []), ...(credited || [])]
        .map((row) => row.photos)
        .filter(Boolean)
        .map((photo) => [photo.id, photo])
    ).values(),
  ];
  if (!photos.length) throw httpError('This order has no files to download yet.', 404);

  // A ZIP of N photos costs N downloads, the same as fetching them one by one.
  // Charging it as a single download would make "download all" the obvious way
  // to dodge the budget entirely.
  await consumeDownloads(env, purchase, photos.length);

  try {
    const files = await Promise.all(
      photos.map(async (photo) => {
        const { downloadUrl } = await createArchiveDownloadUrl(env, {
          archiveKey: photo.archive_key,
          filename: photo.filename,
        });
        return { downloadUrl, filename: photo.filename };
      })
    );
    return { files, purchase };
  } catch (err) {
    // Storage failed after the budget was charged — give it back rather than
    // billing a buyer for files they never received.
    await releaseDownloads(env, purchase, photos.length);
    throw err;
  }
}

/**
 * Signed download for one photo covered by a purchase. This is the guest
 * path: no account, no PIN — ownership of the purchase record IS the
 * authorization, and it never expires.
 */
export async function authorizePurchaseDownload(env, purchaseId, photoId, options = {}) {
  const supabase = getSupabaseAdmin(env);
  const purchase = await loadPurchase(env, purchaseId, options);

  assertDownloadable(purchase);

  const { data: item } = await supabase
    .from('purchase_items')
    .select('photo_id')
    .eq('purchase_id', purchase.id)
    .eq('photo_id', photoId)
    .maybeSingle();

  if (!item) throw httpError('That photo is not part of this purchase.', 403);

  const { data: photo, error } = await supabase
    .from('photos')
    .select('id, archive_key, filename')
    .eq('id', photoId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!photo) throw httpError('Photo not found', 404);

  // Charged before the URL is minted, so an over-budget request never receives
  // a working link; refunded below if storage then fails.
  const budget = await consumeDownloads(env, purchase, 1);

  try {
    const { downloadUrl, expiresIn } = await createArchiveDownloadUrl(env, {
      archiveKey: photo.archive_key,
      filename: photo.filename,
    });
    return {
      downloadUrl,
      expiresIn,
      filename: photo.filename,
      downloadsRemaining: budget.remaining,
    };
  } catch (err) {
    await releaseDownloads(env, purchase, 1);
    throw err;
  }
}

/** Guest spends one of a bundle's remaining downloads on a chosen photo. */
export async function redeemPurchaseCredit(env, purchaseId, photoId, options = {}) {
  const supabase = getSupabaseAdmin(env);
  const purchase = await loadPurchase(env, purchaseId, options);

  if (!isActive(purchase)) throw httpError('This purchase is not completed yet.', 402);
  if (purchase.credited_to_balance) {
    throw httpError('These credits went to your account balance — use them from your gallery.', 400);
  }
  if (!purchase.gallery_id) throw httpError('This purchase is not tied to a gallery.', 400);

  const { data: photo } = await supabase
    .from('photos')
    .select('id, gallery_id')
    .eq('id', photoId)
    .maybeSingle();

  if (!photo || photo.gallery_id !== purchase.gallery_id) {
    throw httpError('That photo is not in this purchase\'s gallery.', 403);
  }

  const { data, error } = await supabase
    .rpc('redeem_purchase_credit', { p_purchase_id: purchase.id, p_photo_id: photoId })
    .single();

  if (error) throw new Error(error.message);
  if (!data?.allowed) throw httpError('No downloads remaining on this purchase.', 403);

  // Mirror into photo_purchases so the gallery page recognizes the guest too.
  if (purchase.email) {
    await supabase
      .from('photo_purchases')
      .insert({
        photo_id: photoId,
        user_id: purchase.user_id,
        email: purchase.email,
        purchase_id: purchase.id,
        stripe_session_id: purchase.stripe_session_id,
        source: 'purchase',
      })
      .then(({ error: insertError }) => {
        if (insertError && insertError.code !== '23505') {
          console.error('[purchases] entitlement mirror failed:', insertError.message);
        }
      });
  }

  // The bundle receipt deliberately carried no download link — there was
  // nothing to download yet. This is where the link finally goes out, once
  // there is a real file behind it. Sends at most once per purchase.
  await sendDownloadReadyEmail(env, purchase).catch((err) => {
    console.error('[purchases] download-ready email failed:', err.message);
  });

  return { remaining: data.remaining };
}

/**
 * Signed-in user spends one account credit on a photo. The RPC is atomic and
 * idempotent per (user, photo), so a double-click can't double-charge.
 */
export async function spendCreditOnPhoto(env, user, photoId) {
  const supabase = getSupabaseAdmin(env);

  const { data: photo } = await supabase
    .from('photos')
    .select('id, gallery_id')
    .eq('id', photoId)
    .maybeSingle();
  if (!photo) throw httpError('Photo not found', 404);

  const { data, error } = await supabase
    .rpc('redeem_download_credit', { p_user_id: user.id, p_photo_id: photoId })
    .single();

  if (error) throw new Error(error.message);
  if (!data?.allowed) {
    const err = httpError('You have no download credits left.', 402);
    err.balance = data?.balance ?? 0;
    throw err;
  }

  // `charged: false` means the redemption found the buyer already owns this
  // photo. Verify that, because a `redeem_download_credit` older than
  // migration 033 mistakes a *lapsed express rental* for ownership: it
  // declines to charge, grants nothing, and the refusal then surfaces
  // further down as an unrelated complaint about the gallery's included
  // downloads. Checking here turns that into something actionable.
  if (!data.charged) {
    const owned = await listOwnedPhotoIds(env, [photoId], { userId: user.id });
    if (!owned.length) {
      throw httpError(
        'This photo can’t be unlocked with a credit yet — the database still has the pre-033 '
        + 'redemption function, which treats an expired express rental as ownership. Run '
        + '033_credit_redeem_ignores_lapsed_rentals.sql, then try again.',
        409
      );
    }
  }

  // Email the link once per gallery, not once per photo — someone spending
  // ten credits across one shoot wants one message, not ten. `charged` is
  // false on a repeat click, which already rules out the common duplicate.
  if (data.charged) {
    const { count } = await supabase
      .from('photo_purchases')
      .select('id, photos!inner(gallery_id)', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('source', 'credit')
      .eq('photos.gallery_id', photo.gallery_id);

    if (count === 1) {
      await sendAccountDownloadEmail(env, {
        email: user.email,
        name: user.user_metadata?.full_name || user.email,
        userId: user.id,
      }).catch((err) => {
        console.error('[purchases] account download email failed:', err.message);
      });
    }
  }

  return { balance: data.balance, charged: data.charged };
}

/**
 * Spend a credit on a photo and hand back a download URL for it.
 *
 * The two halves belong together: the credit buys the photo permanently, so
 * if the file itself can't be served afterwards the buyer hasn't lost the
 * credit — they own the photo now and a retry costs nothing. Saying so is
 * the difference between a transient storage error and an apparent theft of
 * a credit.
 */
export async function downloadPhotoWithCredit(env, user, photoId) {
  const { balance, charged } = await spendCreditOnPhoto(env, user, photoId);
  try {
    const result = await authorizePhotoDownload(env, {
      photoId,
      userId: user.id,
      email: user.email || null,
    });
    return { ...result, balance, charged };
  } catch (err) {
    if (charged) {
      err.message = `${err.message} Your credit was applied and this photo is yours — trying again won’t cost another.`;
      err.balance = balance;
    }
    throw err;
  }
}

/**
 * Purchase + credit history for a registered user, served at
 * /purchases/<user-id>. Guest purchases made with the same email address
 * before signing up are folded in, so nothing gets orphaned.
 */
export async function getUserPurchaseHistory(env, user) {
  const supabase = getSupabaseAdmin(env);
  const email = (user.email || '').toLowerCase();

  const orFilter = email ? `user_id.eq.${user.id},email.eq.${email}` : `user_id.eq.${user.id}`;

  const [{ data: profile }, { data: purchases }, { data: ledger }, { data: entitlements }] = await Promise.all([
    supabase.from('profiles').select('download_credits').eq('id', user.id).maybeSingle(),
    supabase
      .from('purchases')
      .select('*, purchase_items(photo_id), galleries(id, title, slug)')
      .or(orFilter)
      .neq('status', 'pending')
      .order('created_at', { ascending: false }),
    supabase
      .from('credit_ledger')
      .select('*, photos(filename)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100),
    supabase
      .from('photo_purchases')
      // `purchase_id` carries the receipt each photo was paid for under —
      // written up front for a direct purchase, and chosen FIFO across the
      // buyer's bundles when a credit is spent.
      .select(`id, created_at, source, purchase_id, photos(${PHOTO_FIELDS}, galleries(id, title, slug))`)
      .or(orFilter)
      .order('created_at', { ascending: false }),
  ]);

  return {
    credits: profile?.download_credits ?? 0,
    purchases: (purchases || []).map((p) => ({
      ...publicPurchase(p),
      photo_count: p.purchase_items?.length ?? 0,
      purchase_items: undefined,
    })),
    ledger: ledger || [],
    downloads: (entitlements || []).filter((row) => row.photos),
  };
}

/**
 * Backfills guest purchases onto an account once the buyer signs up with the
 * same email — called on first load of the account's history page.
 */
export async function attachGuestPurchases(env, user) {
  const email = (user.email || '').toLowerCase();
  if (!email) return { attached: 0 };

  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('purchases')
    .update({ user_id: user.id })
    .is('user_id', null)
    .eq('email', email)
    .in('status', ['paid', 'partially_refunded'])
    .select('id');

  if (error) {
    console.error('[purchases] guest backfill failed:', error.message);
    return { attached: 0 };
  }

  await supabase
    .from('photo_purchases')
    .update({ user_id: user.id })
    .is('user_id', null)
    .eq('email', email);

  return { attached: data?.length || 0 };
}
