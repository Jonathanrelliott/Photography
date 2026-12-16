import { getSupabaseAdmin } from '../config/supabase.js';
import { deleteObjects } from './storageController.js';
import { noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { galleryLiveEmail } from '../lib/emailTemplates.js';
import { resolveFullGalleryPriceCents } from '../lib/galleryEarlyBirdPricing.js';

function siteUrl(env) {
  return String(env.SITE_URL || 'https://editgenlx.com').replace(/\/$/, '');
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

/**
 * Public lookup by slug, deliberately unfiltered by gallery status. Unlike
 * `getGalleryBySlug` (which hides an offline gallery's photos/description
 * from a visitor), a gallery's title and pricing are meant to be visible
 * *before* it launches — that's the whole point of a pre-registration page.
 */
async function findGalleryBySlugPublic(env, slug) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('galleries')
    .select('id, title, slug')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Public: unlocks early-bird pricing for one gallery. Re-submitting the same
 * email is a silent success — the unique (gallery_id, email) constraint
 * handles the dedupe — so the form never has to explain a conflict to
 * someone who forgot they'd already signed up.
 *
 * `userId` is the caller's own verified account (resolved server-side from
 * their session token by the route, never taken from the request body).
 * When present, it's attached with an upsert rather than a plain insert, so
 * a signed-in visitor who registers with an email they'd already registered
 * anonymously gets that existing row linked to their account instead of
 * silently no-oping — the whole point of asking whether they're signed in.
 */
export async function submitPreRegistration(env, galleryId, email, userId = null) {
  const clean = normalizeEmail(email);
  if (!clean || !clean.includes('@')) {
    const err = new Error('Enter a valid email address.');
    err.status = 400;
    throw err;
  }
  if (!galleryId) {
    const err = new Error('galleryId is required.');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: gallery } = await supabase
    .from('galleries')
    .select('id')
    .eq('id', galleryId)
    .maybeSingle();
  if (!gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }

  if (userId) {
    const { error } = await supabase
      .from('pre_registrations')
      .upsert(
        { gallery_id: galleryId, email: clean, user_id: userId },
        { onConflict: 'gallery_id,email' }
      );
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from('pre_registrations')
      .insert({ gallery_id: galleryId, email: clean });
    // 23505 = unique_violation — already registered, not an error the
    // visitor needs to see.
    if (error && error.code !== '23505') throw new Error(error.message);
  }

  return { ok: true };
}

/** Exact match only — emails always land here already lowercased, and `_`
 *  is a legal, common email character that `ilike` would otherwise treat as
 *  a single-character wildcard and produce false-positive matches for. */
export async function isPreRegisteredEmail(env, galleryId, email) {
  const clean = normalizeEmail(email);
  if (!clean || !galleryId) return false;

  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('pre_registrations')
    .select('id')
    .eq('gallery_id', galleryId)
    .eq('email', clean)
    .maybeSingle();

  if (error) return false;
  return !!data;
}

/** Null when the gallery isn't running this pricing schedule at all — the
 *  overwhelming majority of galleries, which keep using catalog.js pricing
 *  untouched. Returned regardless of `enabled`, so the admin dashboard can
 *  still show a *disabled* schedule's saved dates/prices for editing. */
export async function getGallerySettings(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_settings')
    .select('*')
    .eq('gallery_id', galleryId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Same as `getGallerySettings`, but null when the promotion isn't actually
 * live — either switched off, or never fully configured (no launch date,
 * which is legal now: a gallery_settings row can exist purely to hold a
 * card image — see 031). This is what every buyer-facing path (checkout
 * pricing, the pricing preview) should call, so a gallery that only has a
 * card image set behaves exactly as if this row didn't exist for pricing
 * purposes, and flipping the admin toggle off reverts a real promotion to
 * normal catalog pricing without deleting the saved config.
 */
export async function getActiveGallerySettings(env, galleryId) {
  const settings = await getGallerySettings(env, galleryId);
  return settings?.enabled && settings?.launch_date ? settings : null;
}

/** The values a brand-new row gets for anything the caller didn't send.
 *  Mirrors the column defaults in 028_gallery_early_bird_pricing.sql. */
const NEW_SETTINGS_DEFAULTS = {
  // Off until an admin says otherwise — a promotion is a deliberate act,
  // not a state a gallery drifts into. Matches the column default set in
  // 034_gallery_post_promo_price.sql.
  enabled: false,
  launch_date: null,
  standard_price_window_days: 7,
  individual_photo_cents: 200,
  early_bird_price_cents: 2500,
  standard_price_cents: 3500,
  banner_image_url: null,
  post_promo_price_cents: null,
  promo_description: null,
  promo_includes: [],
};

/** Longest a promo blurb can be. Long enough for a real paragraph, short
 *  enough that it can't push the registration form off the screen. */
const MAX_PROMO_DESCRIPTION = 1000;
const MAX_PROMO_INCLUDES = 12;
const MAX_PROMO_INCLUDE_LENGTH = 120;

/**
 * The "what you get" bullet list, normalized.
 *
 * Accepts either an array or a newline-separated block, because the
 * dashboard collects these as one textarea (one item per line) — typing a
 * list is faster than managing a dozen input rows — while the stored shape
 * is a real array. Blank lines are dropped rather than rendered as empty
 * bullets, and the caps keep a paste-gone-wrong from turning the buyer's
 * page into a wall of text.
 */
function normalizePromoIncludes(value) {
  const items = Array.isArray(value) ? value : String(value ?? '').split('\n');
  return items
    .map((item) => String(item ?? '').trim().slice(0, MAX_PROMO_INCLUDE_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_PROMO_INCLUDES);
}

/**
 * The R2 object key behind a card image URL we uploaded ourselves, or null
 * for anything else. Deliberately narrow: it only ever matches the
 * `promo-banners/` prefix `createBannerUploadUrl` writes to, so a card image
 * that points at one of the gallery's own photos (picked, not uploaded) can
 * never be mistaken for a throwaway upload and deleted out from under the
 * photo that still uses it.
 */
function promoBannerKey(env, url) {
  const base = (env.R2_PUBLIC_BASE_URL || '').replace(/\/$/, '');
  if (!base || !url || !url.startsWith(`${base}/`)) return null;
  const key = decodeURIComponent(url.slice(base.length + 1));
  return key.startsWith('promo-banners/') ? key : null;
}

/**
 * Admin: create or update a gallery's card image and/or early-bird /
 * launch-window pricing schedule. launch_date is optional — a row with none
 * just holds banner_image_url and isn't treated as a live promotion (see
 * getActiveGallerySettings).
 *
 * Patch semantics, not replace: only the keys actually present in `patch`
 * are written, and everything else keeps whatever the row already had. The
 * dashboard saves the card image on its own (the moment one is uploaded,
 * rather than making an admin remember a second "Update" click), so a save
 * carrying only `banner_image_url` must not wipe a configured pricing
 * schedule — and the pricing form, which doesn't always know the current
 * card image, must not wipe that either.
 */
export async function upsertGallerySettings(env, galleryId, patch = {}) {
  if (!galleryId) {
    const err = new Error('galleryId is required.');
    err.status = 400;
    throw err;
  }

  const existing = await getGallerySettings(env, galleryId);
  const sent = (key) => Object.prototype.hasOwnProperty.call(patch, key);
  const kept = (key) => (existing ? existing[key] : NEW_SETTINGS_DEFAULTS[key]);
  const merge = (key, coerce) => (sent(key) ? coerce(patch[key]) : kept(key));
  const cents = (value) => Math.max(0, Math.round(Number(value) || 0));

  const row = {
    gallery_id: galleryId,
    enabled: merge('enabled', (v) => v !== false),
    launch_date: merge('launch_date', (v) => v || null),
    standard_price_window_days: merge(
      'standard_price_window_days',
      (v) => Math.max(1, Math.round(Number(v)) || 7)
    ),
    individual_photo_cents: merge('individual_photo_cents', cents),
    early_bird_price_cents: merge('early_bird_price_cents', cents),
    standard_price_cents: merge('standard_price_cents', cents),
    banner_image_url: merge('banner_image_url', (v) => v || null),
    // Null is meaningful here — it means the full-gallery offer ends with the
    // window — so an empty value stays null instead of collapsing to 0.
    post_promo_price_cents: merge('post_promo_price_cents', (v) => (v === null || v === '' || v === undefined ? null : cents(v))),
    promo_description: merge('promo_description', (v) => String(v ?? '').trim().slice(0, MAX_PROMO_DESCRIPTION) || null),
    promo_includes: merge('promo_includes', normalizePromoIncludes),
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_settings')
    .upsert(row, { onConflict: 'gallery_id' })
    .select()
    .single();

  if (error) {
    // Migrations are applied by hand against the live database here, so a
    // deploy can land ahead of its schema. PostgREST's "column not in the
    // schema cache" is accurate but says nothing about what to do next;
    // name the migration instead.
    if (/promo_description|promo_includes/.test(error.message)) {
      throw new Error(
        'This gallery database is missing the promotion description columns — run migration ' +
        '032_gallery_promo_description.sql in the Supabase SQL editor, then save again.'
      );
    }
    throw new Error(error.message);
  }

  // Replacing a card image orphans the old upload in R2 — nothing else ever
  // references it, and re-picking an image a few times while an admin makes
  // up their mind would otherwise leave a pile of dead multi-megabyte
  // objects behind. Best-effort: a failed cleanup is not worth failing an
  // otherwise successful save over.
  const previousKey = promoBannerKey(env, existing?.banner_image_url);
  if (previousKey && existing.banner_image_url !== data.banner_image_url) {
    try {
      await deleteObjects(env, { bucket: 'r2', keys: [previousKey] });
    } catch (err) {
      console.error('[gallery-pricing] Old card image cleanup failed:', err.message);
    }
  }

  return data;
}

/**
 * Public: the price + tier a buyer would see right now, for the UI to
 * display before checkout. Not authoritative for what gets charged —
 * startCheckout independently recomputes this from the same DB state.
 */
export async function previewGalleryPricing(env, galleryId, email) {
  const settings = await getActiveGallerySettings(env, galleryId);
  if (!settings) return { hasCustomPricing: false };

  const preRegistered = email ? await isPreRegisteredEmail(env, galleryId, email) : false;
  const fullGallery = resolveFullGalleryPriceCents({ settings, isPreRegistered: preRegistered, now: new Date() });

  return {
    hasCustomPricing: true,
    individualPhotoCents: settings.individual_photo_cents,
    earlyBirdPriceCents: settings.early_bird_price_cents,
    standardPriceCents: settings.standard_price_cents,
    postPromoPriceCents: settings.post_promo_price_cents ?? null,
    isPreRegistered: preRegistered,
    bannerImageUrl: settings.banner_image_url || null,
    // What the buyer actually gets, in the photographer's words. Both are
    // optional; empty means the page shows price and dates alone, exactly as
    // it did before 032.
    promoDescription: settings.promo_description || null,
    promoIncludes: Array.isArray(settings.promo_includes) ? settings.promo_includes : [],
    // The price/tier that actually applies to this viewer right now — what
    // checkout would charge them if they bought the full gallery this
    // instant. `earlyBirdPriceCents`/`standardPriceCents` above are the
    // schedule's two fixed numbers regardless of who's asking, which a
    // pre-registration page needs for its "$25 now vs $35 later" pitch.
    fullGallery: fullGallery
      ? { available: true, priceCents: fullGallery.priceCents, tier: fullGallery.tier }
      : { available: false },
    launchDate: settings.launch_date,
    standardPriceWindowDays: settings.standard_price_window_days,
  };
}

/** Public: same as `previewGalleryPricing`, addressed by slug for a
 *  pre-registration page shared before the gallery is public. */
export async function previewGalleryPricingBySlug(env, slug, email) {
  const gallery = await findGalleryBySlugPublic(env, slug);
  if (!gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }
  const result = await previewGalleryPricing(env, gallery.id, email);
  return { ...result, galleryId: gallery.id, galleryTitle: gallery.title };
}

/** Public: same as `submitPreRegistration`, addressed by slug. */
export async function submitPreRegistrationBySlug(env, slug, email, userId = null) {
  const gallery = await findGalleryBySlugPublic(env, slug);
  if (!gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }
  return submitPreRegistration(env, gallery.id, email, userId);
}

/** Admin: how many emails have pre-registered, for the dashboard. */
export async function countPreRegistrations(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { count, error } = await supabase
    .from('pre_registrations')
    .select('id', { count: 'exact', head: true })
    .eq('gallery_id', galleryId);

  if (error) throw new Error(error.message);
  return count || 0;
}

/**
 * Admin: emails everyone who pre-registered for a gallery that it's now
 * live, with a smart link carrying their email so the gallery page
 * recognizes them and shows the early-bird price without them needing to
 * sign in or remember anything.
 *
 * No cron/scheduler in this stack (same constraint as gallery auto-expiry
 * elsewhere in this app), so this fires once, on an admin's click, rather
 * than automatically the moment launch_date arrives.
 */
export async function sendGalleryLaunchEmails(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data: gallery, error: galleryError } = await supabase
    .from('galleries')
    .select('id, title, slug')
    .eq('id', galleryId)
    .maybeSingle();
  if (galleryError) throw new Error(galleryError.message);
  if (!gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }

  const { data: registrations, error } = await supabase
    .from('pre_registrations')
    .select('email')
    .eq('gallery_id', galleryId);
  if (error) throw new Error(error.message);

  if (!registrations?.length) {
    return { sent: 0, failed: 0, total: 0 };
  }

  const base = siteUrl(env);
  const from = noReplySender(env);
  const replyTo = supportReplyTo(env);

  const sendOne = async ({ email }) => {
    // The gallery page reads this back as ?user=<email> and treats it as the
    // buyer's identity for pricing — effectively a bearer credential for the
    // early-bird price, scoped to "someone with this link", same tradeoff as
    // any other emailed magic link. Losing it only costs a $10 price
    // difference, not account access, so that's an acceptable trade for a
    // one-click experience.
    const galleryUrl = `${base}/galleries/${gallery.slug}?user=${encodeURIComponent(email)}`;
    await sendEmail(env, {
      to: email,
      from,
      replyTo,
      ...galleryLiveEmail({ title: gallery.title, galleryUrl, contact: replyTo }),
    });
  };

  // Chunked concurrency instead of one big Promise.all — keeps a large
  // pre-registration list from firing hundreds of requests at Resend at
  // once, without needing a real queue for what is a one-off blast.
  const CHUNK_SIZE = 20;
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < registrations.length; i += CHUNK_SIZE) {
    const chunk = registrations.slice(i, i + CHUNK_SIZE);
    const results = await Promise.allSettled(chunk.map(sendOne));
    for (const result of results) {
      if (result.status === 'fulfilled') sent += 1;
      else {
        failed += 1;
        console.error('[gallery-pricing] Launch email failed:', result.reason?.message);
      }
    }
  }

  return { sent, failed, total: registrations.length };
}
