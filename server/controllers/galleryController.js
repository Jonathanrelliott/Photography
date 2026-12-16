import { getSupabaseAdmin, getSupabaseAnon } from '../config/supabase.js';
import { getAuthedUser } from './profileController.js';
import { createArchiveDownloadUrl, deleteObjects } from './storageController.js';
import { GALLERY_PALETTES, GALLERY_PRESETS, HERO_EFFECTS, MAX_HERO_IMAGES, sanitizeFocalPoint } from '../lib/galleryThemes.js';
import { passwordPolicyError } from '../lib/passwordPolicy.js';
import { noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { galleryReadyEmail } from '../lib/emailTemplates.js';

const HERO_EFFECT_VALUES = HERO_EFFECTS.map((e) => e.value);
const DESIGN_PRESET_VALUES = GALLERY_PRESETS.map((p) => p.value);
const DESIGN_PALETTE_VALUES = GALLERY_PALETTES.map((p) => p.value);

const WATERMARK_STYLE_VALUES = ['tiled', 'center', 'corner', 'wavy'];

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/** Every entry must be a valid "X% Y%" focal point; anything else falls back to center. */
function sanitizeHeroPositions(positions) {
  if (!Array.isArray(positions)) return [];
  return positions.slice(0, MAX_HERO_IMAGES).map(sanitizeFocalPoint);
}

function slugify(text) {
  return String(text || 'gallery')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    || 'gallery';
}

export const SLUG_MODES = ['auto', 'id', 'manual'];

/**
 * An opaque, all-numeric address for a private gallery: 'g-4820193756'.
 *
 * Ten digits is ten billion possibilities, so the address itself is not a
 * realistic way in even before the view password — and unlike a title-derived
 * slug it leaks neither the team nor the date to anyone who sees the URL.
 * The 'g-' prefix keeps it visually distinct from a named gallery.
 */
function randomIdSlug() {
  let digits = '';
  for (let i = 0; i < 10; i += 1) {
    digits += Math.floor(Math.random() * 10);
  }
  return 'g-' + digits;
}

/** True when no gallery other than `exceptId` already answers to this slug. */
export async function isSlugAvailable(env, rawSlug, exceptId = null) {
  const provided = String(rawSlug || '').trim();
  const slug = slugify(provided);
  // slugify() falls back to 'gallery' for input with nothing usable in it, so
  // the emptiness has to be judged before slugifying — otherwise an empty box
  // would report on an address the admin never typed.
  if (!provided || !slug) return { slug: '', available: false, reason: 'invalid' };
  const supabase = getSupabaseAdmin(env);
  let query = supabase.from('galleries').select('id').eq('slug', slug).limit(1);
  if (exceptId) query = query.neq('id', exceptId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return { slug, available: !(data && data.length) };
}

/**
 * Picks the gallery's address in the shape the admin asked for.
 *
 * 'auto' appends a counter when the name is taken — 'varsity-softball', then
 * '-2', then '-3'. For a *private* gallery it tries the session date first
 * ('varsity-softball-2026-09-10'), because a photographer shooting the same
 * team every week otherwise ends up with a pile of '-2', '-3', '-4' addresses
 * that nobody, themselves included, can tell apart.
 *
 * 'manual' never invents a fallback: a taken address is an error the admin has
 * to resolve, since silently handing them a different one than they typed is
 * exactly what manual mode exists to avoid.
 */
async function allocateSlug(env, { mode = 'auto', title, slug, sessionDate, isPrivate = false } = {}) {
  const supabase = getSupabaseAdmin(env);

  const taken = async (candidate) => {
    const { data, error } = await supabase.from('galleries').select('id').eq('slug', candidate).limit(1);
    if (error) throw new Error(error.message);
    return !!(data && data.length);
  };

  if (mode === 'id') {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidate = randomIdSlug();
      if (!(await taken(candidate))) return candidate;
    }
    throw new Error('Could not allocate a unique gallery address');
  }

  if (mode === 'manual') {
    const provided = String(slug || '').trim();
    const candidate = slugify(provided);
    if (!provided || !candidate) {
      const err = new Error('Enter a gallery address.');
      err.status = 400;
      throw err;
    }
    if (await taken(candidate)) {
      const err = new Error('The address "' + candidate + '" is already in use. Pick a different one.');
      err.status = 409;
      err.code = 'slug_taken';
      throw err;
    }
    return candidate;
  }

  const base = slugify(slug || title);
  if (!(await taken(base))) return base;

  if (isPrivate && sessionDate) {
    const dated = slugify(base + '-' + String(sessionDate).slice(0, 10));
    if (!(await taken(dated))) return dated;
  }

  for (let attempt = 2; attempt <= 50; attempt += 1) {
    const candidate = base + '-' + attempt;
    if (!(await taken(candidate))) return candidate;
  }
  throw new Error('Could not allocate a unique gallery address');
}

/**
 * Whether a viewer holding `password` may see a password-locked gallery.
 * A gallery with no view_password is never locked, so this is only ever
 * consulted for the ones that set one.
 */
export function viewPasswordMatches(gallery, password) {
  if (!gallery?.view_password) return true;
  return String(password || '') === String(gallery.view_password);
}

/**
 * No cron/scheduler in this stack, so gallery auto-expiry is lazy: every read
 * path flips any past-due gallery to 'offline' (never deletes it) first.
 */
async function expireOverdueGalleries(supabase) {
  await supabase
    .from('galleries')
    .update({ status: 'offline' })
    .lt('expires_at', new Date().toISOString())
    .neq('status', 'offline');
}

/** PGRST116 = "Cannot coerce the result to a single JSON object" — .single()
 * got 0 rows, almost always because the gallery id no longer exists (e.g. it
 * was deleted from another tab). Surface a clear 404 instead of the raw
 * PostgREST message. */
function throwGalleryUpdateError(error) {
  // Reads degrade gracefully when a migration hasn't run yet, but a write to a
  // column that doesn't exist can only fail — so say which migration is missing
  // instead of surfacing a raw Postgres error.
  if (
    error.code === '42703'
    || error.code === 'PGRST204'
    || /column .* does not exist/i.test(error.message || '')
    || /could not find the .* column/i.test(error.message || '')
  ) {
    const err = new Error('That setting needs a database migration that has not been run yet. Run the latest file in supabase/migrations, then try again.');
    err.status = 503;
    throw err;
  }
  if (error.code === '23505') {
    const err = new Error('That gallery address is already in use. Pick a different one.');
    err.status = 409;
    err.code = 'slug_taken';
    throw err;
  }
  if (error.code === 'PGRST116') {
    const err = new Error('Gallery not found — it may have been deleted, or this page is out of date. Try refreshing.');
    err.status = 404;
    throw err;
  }
  throw new Error(error.message);
}

/**
 * The display name for a user id, for the places the UI names a person who
 * isn't the one signed in. Never throws: a missing profile just means we fall
 * back to whatever the caller already had (usually their email).
 */
async function lookupUsername(supabase, userId) {
  if (!userId) return null;
  const { data } = await supabase
    .from('profiles')
    .select('username, full_name')
    .eq('id', userId)
    .maybeSingle();
  return data?.username || data?.full_name || null;
}

/** The same lookup for a page of galleries at once, keyed by user id. */
async function lookupUsernames(supabase, userIds) {
  const ids = Array.from(new Set((userIds || []).filter(Boolean)));
  if (!ids.length) return new Map();
  const { data } = await supabase
    .from('profiles')
    .select('id, username, full_name')
    .in('id', ids);
  return new Map((data || []).map((row) => [row.id, row.username || row.full_name || null]));
}

/**
 * The card image from an embedded `gallery_settings(banner_image_url)`.
 *
 * gallery_settings is a 1:1 embed (its PK is the FK), so PostgREST returns
 * it as a single object — but guard against an array just in case, since a
 * schema-cache change on that relationship would otherwise silently drop
 * every card image rather than fail loudly.
 */
function embeddedBannerImageUrl(gallery) {
  const settings = Array.isArray(gallery?.gallery_settings)
    ? gallery.gallery_settings[0]
    : gallery?.gallery_settings;
  return settings?.banner_image_url || null;
}

export async function listGalleries(env, { status = 'online', includeAll = false } = {}) {
  const supabase = getSupabaseAdmin(env);
  await expireOverdueGalleries(supabase);
  let query = supabase
    .from('galleries')
    .select('*, photos(count), gallery_settings(banner_image_url)')
    .order('session_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (!includeAll) {
    query = query.eq('status', status).eq('is_public', true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  // One lookup for the whole page rather than one per gallery: the admin list
  // is the only caller that names claimants, and it names a lot of them.
  const usernames = includeAll
    ? await lookupUsernames(supabase, (data || []).map((g) => g.claimed_by_user_id))
    : new Map();

  return (data || []).map((gallery) => {
    const photo_count = gallery.photos?.[0]?.count ?? 0;
    const banner_image_url = embeddedBannerImageUrl(gallery);

    // Public (non-admin) listing must never leak the claim PIN or who claimed
    // it. `setup_key` goes with them: nothing in the app reads it today, but
    // it's a per-gallery random secret and a public JSON listing is no place
    // for one.
    if (!includeAll) {
      const { photos, gallery_settings, access_pin, access_pin_expires_at, claimed_by_user_id, claimed_by_email, guest_password, view_password, setup_key, ...pub } = gallery;
      void (photos, gallery_settings, access_pin, access_pin_expires_at, claimed_by_user_id, claimed_by_email, guest_password, view_password, setup_key);
      return { ...pub, photo_count, banner_image_url, view_locked: !!view_password };
    }
    return {
      ...gallery,
      photo_count,
      banner_image_url,
      photos: undefined,
      gallery_settings: undefined,
      view_locked: !!gallery.view_password,
      claimed_by_username: usernames.get(gallery.claimed_by_user_id) || null,
    };
  });
}

/**
 * The gallery types and team names already in use, most recent first.
 *
 * Both fields are free text, which is right — a new sport shouldn't need a
 * schema change — but free text drifts: "Softball", "softball", and "Soft
 * ball" become three types across one season, and the related-galleries
 * lookup joins on an exact team_name match, so a typo silently orphans a
 * gallery. Offering what's already there makes the consistent choice the
 * easy one without forbidding a genuinely new value.
 *
 * De-duplicated case-insensitively, keeping the most recent spelling as the
 * canonical one, since that's the one the admin most recently decided on.
 */
export async function listGallerySuggestions(env) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('galleries')
    .select('gallery_type, team_name, created_at')
    .order('created_at', { ascending: false })
    .limit(400);

  if (error) throw new Error(error.message);

  const collect = (key) => {
    const seen = new Map();
    for (const row of data || []) {
      const value = (row[key] || '').trim();
      if (!value) continue;
      const fold = value.toLowerCase();
      if (!seen.has(fold)) seen.set(fold, value);
    }
    return Array.from(seen.values()).slice(0, 40);
  };

  return { galleryTypes: collect('gallery_type'), teamNames: collect('team_name') };
}

/**
 * Watermark and capture-guard columns, kept out of the main select.
 *
 * They arrive across two migrations (025, then 026's hide-for-admin), and a
 * site deployed ahead of either would otherwise break — PostgREST fails the
 * whole query for one unknown column. So the sets are tried newest first and
 * the read falls back a step at a time, which makes the deploy order of code
 * and migrations stop mattering. Crucially it degrades one migration at a
 * time: missing 026 must not also throw away 025's settings.
 */
const WATERMARK_FIELD_SETS = [
  `
  watermark_enabled, watermark_text, watermark_style, watermark_opacity,
  watermark_scale, watermark_rotation, watermark_color,
  watermark_identify_viewer, watermark_hide_for_owner, watermark_hide_for_admin,
  capture_guard_enabled,
`,
  `
  watermark_enabled, watermark_text, watermark_style, watermark_opacity,
  watermark_scale, watermark_rotation, watermark_color,
  watermark_identify_viewer, watermark_hide_for_owner,
  capture_guard_enabled,
`,
  '',
];

/** True for PostgREST's "you asked for a column that isn't there" error. */
function isMissingColumn(error) {
  return error?.code === '42703' || /column .* does not exist/i.test(error?.message || '');
}

/** Runs `attempt(fields)` against each field set until one sticks. */
async function selectWithOptionalColumns(attempt) {
  let last;
  for (const fields of WATERMARK_FIELD_SETS) {
    last = await attempt(fields);
    if (!last.error || !isMissingColumn(last.error)) return last;
  }
  return last;
}

export async function getGalleryBySlug(env, slug) {
  const supabase = getSupabaseAdmin(env);
  await expireOverdueGalleries(supabase);
  const selectFor = (extras) => `
      id, title, slug, slug_mode, view_password, description, gallery_type, session_date,
      cover_preview_url, hero_photo_url, hero_photo_urls, hero_photo_positions, hero_effect, layout, status, team_name, created_at,
      claimed_by_user_id, claimed_by_email,
      access_pin, access_pin_expires_at, expires_at,
      guest_access_enabled, is_public, allow_public_downloads,
      download_limit, download_count,
      design_preset, design_palette,
      ${extras}
      photos (
        id, filename, preview_url, preview_key, mime_type,
        width, height, player_name, player_number, team_name,
        tags, sort_order, created_at
      )
    `;

  const { data, error } = await selectWithOptionalColumns((fields) => supabase
    .from('galleries')
    .select(selectFor(fields))
    .eq('slug', slug)
    .single());

  if (error) {
    const err = new Error(error.code === 'PGRST116' ? 'Gallery not found' : error.message);
    err.status = error.code === 'PGRST116' ? 404 : 500;
    throw err;
  }
  if (data?.photos) {
    data.photos = [...data.photos].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }
  if (data) {
    const pinExpired = data.access_pin_expires_at ? new Date(data.access_pin_expires_at) < new Date() : false;
    data.claim_status = data.claimed_by_user_id
      ? 'claimed'
      : data.access_pin && !pinExpired
        ? 'available'
        : 'none';

    // Who claimed it, named the way they'd want to be named. The email is
    // still carried for admins who need to actually contact them, but the
    // UI shows this instead wherever it just has to say *who*.
    data.claimed_by_username = data.claimed_by_user_id
      ? await lookupUsername(supabase, data.claimed_by_user_id)
      : null;

    if (data.is_public && data.team_name) {
      const { data: related } = await supabase
        .from('galleries')
        .select('id, title, slug, cover_preview_url, session_date, photos(count), gallery_settings(banner_image_url)')
        .eq('team_name', data.team_name)
        .eq('is_public', true)
        .eq('status', 'online')
        .neq('id', data.id)
        .order('session_date', { ascending: false, nullsFirst: false })
        .limit(6);
      data.related_galleries = (related || []).map((g) => ({
        ...g,
        photo_count: g.photos?.[0]?.count ?? 0,
        banner_image_url: embeddedBannerImageUrl(g),
        photos: undefined,
        gallery_settings: undefined,
      }));
    }
  }
  return data;
}

/**
 * Generate a fresh random 6-digit claim PIN for a gallery, valid 7 days.
 * Clears any existing claim so the gallery is open to be (re)claimed —
 * regenerating the PIN is the admin's explicit "I changed it myself" action.
 */
export async function generateGalleryPin(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const pin = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('galleries')
    .update({
      access_pin: pin,
      access_pin_expires_at: expiresAt,
      claimed_by_user_id: null,
      claimed_by_email: null,
    })
    .eq('id', galleryId)
    .select()
    .single();

  if (error) throwGalleryUpdateError(error);
  return data;
}

/**
 * One-click "your photos are ready" email. The admin picks the recipient
 * explicitly rather than this reading it off the gallery, because the two
 * common cases need different sources: an already-claimed gallery has
 * `claimed_by_email` on file, but a freshly-uploaded gallery usually doesn't
 * have anyone attached yet — the admin is the one who knows who to tell.
 *
 * Includes the active claim PIN when there is one, so an unclaimed gallery's
 * email is self-sufficient — the client doesn't need a separate message with
 * the PIN in it.
 */
export async function notifyGalleryReady(env, galleryId, { email, message } = {}) {
  const to = String(email || '').trim().toLowerCase();
  if (!to || !to.includes('@')) {
    const err = new Error('Enter a valid email address.');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: gallery, error } = await supabase
    .from('galleries')
    .select('id, title, slug, access_pin, access_pin_expires_at, claimed_by_user_id')
    .eq('id', galleryId)
    .single();

  if (error || !gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }

  const galleryUrl = `${env.SITE_URL}/galleries/${gallery.slug}`;
  const hasLivePin = gallery.access_pin
    && !gallery.claimed_by_user_id
    && (!gallery.access_pin_expires_at || new Date(gallery.access_pin_expires_at) > new Date());
  const cleanMessage = String(message || '').trim();
  const replyTo = supportReplyTo(env);

  // With a live PIN the button carries it as ?pin= so one tap claims the
  // gallery; without one this is a plain "your photos are ready".
  const result = await sendEmail(env, {
    to,
    from: noReplySender(env),
    replyTo,
    ...galleryReadyEmail({
      title: gallery.title,
      galleryUrl,
      pin: hasLivePin ? gallery.access_pin : null,
      pinExpiresAt: hasLivePin ? gallery.access_pin_expires_at : null,
      message: cleanMessage || null,
      contact: replyTo,
    }),
  });

  return { ok: true, to, skipped: !!result?.skipped };
}

/**
 * A signed-in client redeems a gallery's PIN to link it to their account.
 * Once claimed, the PIN is voided (cleared) — it only becomes usable again
 * if an admin explicitly generates a new one.
 */
export async function claimGalleryBySlug(env, slug, pin, user) {
  const supabase = getSupabaseAdmin(env);
  const { data: gallery, error } = await supabase
    .from('galleries')
    .select('id, access_pin, access_pin_expires_at, claimed_by_user_id')
    .eq('slug', slug)
    .single();

  if (error || !gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }

  if (gallery.claimed_by_user_id) {
    if (gallery.claimed_by_user_id === user.id) {
      return getGalleryBySlug(env, slug);
    }
    const err = new Error('This gallery has already been claimed.');
    err.status = 409;
    throw err;
  }

  if (!gallery.access_pin) {
    const err = new Error('This gallery does not have an active claim PIN.');
    err.status = 400;
    throw err;
  }

  const expired = gallery.access_pin_expires_at
    ? new Date(gallery.access_pin_expires_at) < new Date()
    : false;
  if (expired) {
    const err = new Error('This PIN has expired. Ask your photographer for a new one.');
    err.status = 410;
    throw err;
  }

  if (String(pin || '').trim() !== String(gallery.access_pin).trim()) {
    const err = new Error('Incorrect PIN.');
    err.status = 401;
    throw err;
  }

  // Claiming only records ownership — it never touches `status` (client
  // access) or `is_public` (listing visibility). A claimed gallery stays
  // exactly as visible/accessible as it already was.
  const { error: updateError } = await supabase
    .from('galleries')
    .update({
      claimed_by_user_id: user.id,
      claimed_by_email: user.email,
      access_pin: null,
      access_pin_expires_at: null,
    })
    .eq('id', gallery.id);

  if (updateError) throw new Error(updateError.message);
  return getGalleryBySlug(env, slug);
}

/**
 * A client with no existing account claims a gallery by PIN and sets a
 * password for it in one step, instead of being sent through full account
 * signup (name/phone/email-confirmation) before they can claim anything.
 *
 * Creates a lightweight Supabase Auth account for their email — or, if that
 * email is already registered, verifies the password they typed against the
 * existing account (never claims onto an account it can't authenticate as,
 * just because the caller knows the gallery PIN). Either way, on success it
 * returns a ready-to-use session so the client is signed in immediately.
 */
export async function claimGalleryWithPassword(env, slug, { pin, email, password } = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!cleanEmail) {
    const err = new Error('Enter your email address.');
    err.status = 400;
    throw err;
  }
  const policyError = passwordPolicyError(cleanPassword);
  if (policyError) {
    const err = new Error(policyError);
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: gallery, error } = await supabase
    .from('galleries')
    .select('id, access_pin, access_pin_expires_at, claimed_by_user_id')
    .eq('slug', slug)
    .single();

  if (error || !gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }
  if (gallery.claimed_by_user_id) {
    const err = new Error('This gallery has already been claimed.');
    err.status = 409;
    throw err;
  }
  if (!gallery.access_pin) {
    const err = new Error('This gallery does not have an active claim PIN.');
    err.status = 400;
    throw err;
  }
  const expired = gallery.access_pin_expires_at
    ? new Date(gallery.access_pin_expires_at) < new Date()
    : false;
  if (expired) {
    const err = new Error('This PIN has expired. Ask your photographer for a new one.');
    err.status = 410;
    throw err;
  }
  if (String(pin || '').trim() !== String(gallery.access_pin).trim()) {
    const err = new Error('Incorrect PIN.');
    err.status = 401;
    throw err;
  }

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email: cleanEmail,
    password: cleanPassword,
    email_confirm: true,
  });
  const createdNewUser = !!created?.user;

  if (!createdNewUser) {
    const alreadyExists = /already.*(registered|exists)/i.test(createError?.message || '');
    if (!alreadyExists) {
      throw new Error(createError?.message || 'Could not create your account.');
    }
  }

  // Minting a session also doubles as the password check for an existing
  // account — if it fails here, we stop before touching the gallery.
  const anon = getSupabaseAnon(env);
  const { data: signInData, error: signInError } = await anon.auth.signInWithPassword({
    email: cleanEmail,
    password: cleanPassword,
  });

  if (signInError || !signInData?.session) {
    if (createdNewUser) {
      await supabase.auth.admin.deleteUser(created.user.id).catch(() => {});
      throw new Error('Could not finish creating your account. Please try again.');
    }
    const err = new Error('An account already exists for this email. Log in, then enter the PIN again to claim this gallery.');
    err.status = 409;
    throw err;
  }

  const userId = signInData.user.id;
  const { error: updateError } = await supabase
    .from('galleries')
    .update({
      claimed_by_user_id: userId,
      claimed_by_email: cleanEmail,
      access_pin: null,
      access_pin_expires_at: null,
    })
    .eq('id', gallery.id);

  if (updateError) {
    if (createdNewUser) {
      await supabase.auth.admin.deleteUser(userId).catch(() => {});
    }
    throw new Error(updateError.message);
  }

  const updatedGallery = await getGalleryBySlug(env, slug);
  return {
    gallery: updatedGallery,
    session: {
      access_token: signInData.session.access_token,
      refresh_token: signInData.session.refresh_token,
    },
  };
}

export async function getGalleryById(env, id) {
  const supabase = getSupabaseAdmin(env);
  await expireOverdueGalleries(supabase);
  const { data, error } = await supabase
    .from('galleries')
    .select('*, photos(*)')
    .eq('id', id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Client-owner (or admin) sets/clears when this gallery auto-closes. Callers
 * must run `assertCanManageSharing` first — this function does not itself
 * check permissions.
 */
export async function setGalleryExpiration(env, galleryId, expiresAt) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('galleries')
    .update({ expires_at: expiresAt || null })
    .eq('id', galleryId)
    .select()
    .single();

  if (error) throwGalleryUpdateError(error);
  return data;
}

const GALLERY_LAYOUTS = ['grid', 'masonry', 'justified', 'cover-hero', 'hero-banner'];

/**
 * Client-owner (or admin) editable "gallery design" fields: client-access
 * status, public listing + public downloads, cover/hero photo, grid layout,
 * and guest access.
 *
 * `featured` is asymmetric: admins can set it either way, but a non-admin
 * owner may only ever turn it OFF (never on) — admin featuring is a
 * promotional decision the client can decline but not grant themselves.
 *
 * Callers must run `assertCanManageSharing` first — this function does not
 * itself check ownership permissions.
 */
export async function updateGalleryDesign(env, galleryId, updates, isAdmin = false) {
  const supabase = getSupabaseAdmin(env);
  const mapped = {};

  if (updates.status !== undefined) {
    const next = String(updates.status).toLowerCase();
    if (['online', 'offline'].includes(next)) mapped.status = next;
  }
  if (updates.is_public !== undefined) mapped.is_public = !!updates.is_public;
  if (updates.allow_public_downloads !== undefined) mapped.allow_public_downloads = !!updates.allow_public_downloads;
  if (updates.cover_preview_url !== undefined) mapped.cover_preview_url = updates.cover_preview_url || null;
  if (updates.hero_photo_url !== undefined) mapped.hero_photo_url = updates.hero_photo_url || null;
  if (updates.hero_photo_urls !== undefined) {
    if (!Array.isArray(updates.hero_photo_urls)) {
      const err = new Error('hero_photo_urls must be an array of photo URLs.');
      err.status = 400;
      throw err;
    }
    mapped.hero_photo_urls = updates.hero_photo_urls
      .filter((url) => typeof url === 'string' && url.trim())
      .slice(0, MAX_HERO_IMAGES);
  }
  if (updates.hero_photo_positions !== undefined) {
    mapped.hero_photo_positions = sanitizeHeroPositions(updates.hero_photo_positions);
  }
  if (updates.hero_effect !== undefined && HERO_EFFECT_VALUES.includes(updates.hero_effect)) {
    mapped.hero_effect = updates.hero_effect;
  }
  if (updates.design_preset !== undefined && DESIGN_PRESET_VALUES.includes(updates.design_preset)) {
    mapped.design_preset = updates.design_preset;
  }
  if (updates.design_palette !== undefined && DESIGN_PALETTE_VALUES.includes(updates.design_palette)) {
    mapped.design_palette = updates.design_palette;
  }
  if (updates.layout !== undefined && GALLERY_LAYOUTS.includes(updates.layout)) mapped.layout = updates.layout;
  // Elite access is a paid entitlement, so only an admin can switch it on;
  // an owner is allowed to give it up.
  if (updates.elite_access !== undefined) {
    if (isAdmin) mapped.elite_access = !!updates.elite_access;
    else if (updates.elite_access === false) mapped.elite_access = false;
  }
  if (updates.featured !== undefined) {
    if (isAdmin) mapped.featured = !!updates.featured;
    else if (updates.featured === false) mapped.featured = false;
  }

  if (updates.guest_access_enabled !== undefined) {
    const enabling = !!updates.guest_access_enabled;
    const providedPassword = updates.guest_password?.trim();
    if (enabling) {
      if (providedPassword) {
        mapped.guest_password = providedPassword;
      } else {
        const { data: existing } = await supabase
          .from('galleries')
          .select('guest_password')
          .eq('id', galleryId)
          .single();
        if (!existing?.guest_password) {
          const err = new Error('Set a password before enabling guest access.');
          err.status = 400;
          throw err;
        }
      }
    } else if (providedPassword) {
      mapped.guest_password = providedPassword;
    }
    mapped.guest_access_enabled = enabling;
  } else if (updates.guest_password !== undefined && updates.guest_password?.trim()) {
    mapped.guest_password = updates.guest_password.trim();
  }

  const { data, error } = await supabase
    .from('galleries')
    .update(mapped)
    .eq('id', galleryId)
    .select()
    .single();

  if (error) throwGalleryUpdateError(error);
  return data;
}

export async function createGallery(env, payload, userId = null) {
  const supabase = getSupabaseAdmin(env);
  const title = payload.title?.trim() || 'Untitled Gallery';
  const mode = SLUG_MODES.includes(payload.slug_mode || payload.slugMode)
    ? (payload.slug_mode || payload.slugMode)
    : 'auto';
  const sessionDate = payload.session_date || payload.sessionDate || null;
  const viewPassword = String(payload.view_password ?? payload.viewPassword ?? '').trim();

  // An id-mode gallery is private by definition — its whole point is an
  // address that gives nothing away — so it never lands in the public listing
  // unless the admin explicitly says otherwise.
  const isPublic = payload.is_public !== undefined
    ? !!payload.is_public
    : mode !== 'id';

  if (mode === 'id' && !viewPassword) {
    const err = new Error('A private ID gallery needs a viewing password.');
    err.status = 400;
    throw err;
  }

  const slug = await allocateSlug(env, {
    mode,
    title,
    slug: payload.slug,
    sessionDate,
    isPrivate: !isPublic,
  });

  const row = {
    title,
    slug,
    slug_mode: mode,
    description: payload.description || null,
    gallery_type: payload.gallery_type || payload.galleryType || null,
    session_date: sessionDate,
    team_name: payload.team_name || payload.teamName || null,
    access_pin: payload.access_pin || payload.accessPin || null,
    view_password: viewPassword || null,
    is_public: isPublic,
    status: payload.status || 'offline',
    created_by: userId,
  };

  const { data, error } = await supabase.from('galleries').insert(row).select().single();

  if (error) {
    // Someone else took the address between the availability check and the
    // insert. Auto and id modes can just try again with a fresh candidate;
    // manual has to come back to the admin, since only they can choose.
    if (error.code === '23505') {
      if (mode === 'manual') {
        const err = new Error('The address "' + slug + '" was just taken. Pick a different one.');
        err.status = 409;
        err.code = 'slug_taken';
        throw err;
      }
      const retrySlug = await allocateSlug(env, {
        mode,
        title,
        slug: payload.slug,
        sessionDate,
        isPrivate: !isPublic,
      });
      const retry = await supabase.from('galleries').insert({ ...row, slug: retrySlug }).select().single();
      if (retry.error) throw new Error(retry.error.message);
      return retry.data;
    }
    throw new Error(error.message);
  }

  return data;
}

export async function updateGallery(env, id, updates) {
  const supabase = getSupabaseAdmin(env);
  const mapped = {
    ...(updates.title !== undefined ? { title: updates.title } : {}),
    ...(updates.slug !== undefined ? { slug: slugify(updates.slug) } : {}),
    ...(updates.slug_mode !== undefined && SLUG_MODES.includes(updates.slug_mode)
      ? { slug_mode: updates.slug_mode }
      : {}),
    ...(updates.description !== undefined ? { description: updates.description } : {}),
    ...(updates.gallery_type !== undefined || updates.galleryType !== undefined
      ? { gallery_type: updates.gallery_type ?? updates.galleryType }
      : {}),
    ...(updates.session_date !== undefined || updates.sessionDate !== undefined
      ? { session_date: updates.session_date ?? updates.sessionDate }
      : {}),
    ...(updates.team_name !== undefined || updates.teamName !== undefined
      ? { team_name: updates.team_name ?? updates.teamName }
      : {}),
    ...(updates.access_pin !== undefined || updates.accessPin !== undefined
      ? { access_pin: updates.access_pin ?? updates.accessPin }
      : {}),
    ...(updates.view_password !== undefined || updates.viewPassword !== undefined
      ? { view_password: String(updates.view_password ?? updates.viewPassword ?? '').trim() || null }
      : {}),
    ...(updates.status !== undefined
      ? { status: String(updates.status).toLowerCase() }
      : {}),
    ...(updates.cover_preview_url !== undefined || updates.coverPreviewUrl !== undefined
      ? { cover_preview_url: updates.cover_preview_url ?? updates.coverPreviewUrl }
      : {}),
    ...(updates.hero_photo_url !== undefined ? { hero_photo_url: updates.hero_photo_url } : {}),
    ...(updates.hero_photo_urls !== undefined && Array.isArray(updates.hero_photo_urls)
      ? { hero_photo_urls: updates.hero_photo_urls.filter((url) => typeof url === 'string' && url.trim()).slice(0, MAX_HERO_IMAGES) }
      : {}),
    ...(updates.hero_photo_positions !== undefined
      ? { hero_photo_positions: sanitizeHeroPositions(updates.hero_photo_positions) }
      : {}),
    ...(updates.hero_effect !== undefined && HERO_EFFECT_VALUES.includes(updates.hero_effect)
      ? { hero_effect: updates.hero_effect }
      : {}),
    ...(updates.design_preset !== undefined && DESIGN_PRESET_VALUES.includes(updates.design_preset)
      ? { design_preset: updates.design_preset }
      : {}),
    ...(updates.design_palette !== undefined && DESIGN_PALETTE_VALUES.includes(updates.design_palette)
      ? { design_palette: updates.design_palette }
      : {}),
    ...(updates.layout !== undefined && GALLERY_LAYOUTS.includes(updates.layout) ? { layout: updates.layout } : {}),
    ...(updates.featured !== undefined ? { featured: !!updates.featured } : {}),
    ...(updates.payment_status !== undefined ? { payment_status: updates.payment_status } : {}),
    ...(updates.is_public !== undefined ? { is_public: !!updates.is_public } : {}),
    ...(updates.allow_public_downloads !== undefined ? { allow_public_downloads: !!updates.allow_public_downloads } : {}),
    ...(updates.download_limit !== undefined
      ? {
          download_limit:
            updates.download_limit === '' || updates.download_limit === null || Number(updates.download_limit) === -1
              ? null
              : Number(updates.download_limit),
        }
      : {}),
    // Surface watermark + capture guard. Bounds are enforced here as well as
    // in the CHECK constraints, so a bad value fails as a clear 400 rather
    // than a Postgres constraint error the admin can't read.
    ...(updates.watermark_enabled !== undefined ? { watermark_enabled: !!updates.watermark_enabled } : {}),
    ...(updates.watermark_text !== undefined
      ? { watermark_text: String(updates.watermark_text || '').trim().slice(0, 80) || null }
      : {}),
    ...(updates.watermark_style !== undefined && WATERMARK_STYLE_VALUES.includes(updates.watermark_style)
      ? { watermark_style: updates.watermark_style }
      : {}),
    ...(updates.watermark_opacity !== undefined
      ? { watermark_opacity: clampNumber(updates.watermark_opacity, 0.02, 1, 0.18) }
      : {}),
    ...(updates.watermark_scale !== undefined
      ? { watermark_scale: clampNumber(updates.watermark_scale, 0.4, 3, 1) }
      : {}),
    ...(updates.watermark_rotation !== undefined
      ? { watermark_rotation: Math.round(clampNumber(updates.watermark_rotation, -90, 90, -30)) }
      : {}),
    ...(updates.watermark_color !== undefined && /^#[0-9a-f]{6}$/i.test(updates.watermark_color || '')
      ? { watermark_color: updates.watermark_color }
      : {}),
    ...(updates.watermark_identify_viewer !== undefined
      ? { watermark_identify_viewer: !!updates.watermark_identify_viewer }
      : {}),
    ...(updates.watermark_hide_for_owner !== undefined
      ? { watermark_hide_for_owner: !!updates.watermark_hide_for_owner }
      : {}),
    ...(updates.watermark_hide_for_admin !== undefined
      ? { watermark_hide_for_admin: !!updates.watermark_hide_for_admin }
      : {}),
    ...(updates.capture_guard_enabled !== undefined
      ? { capture_guard_enabled: !!updates.capture_guard_enabled }
      : {}),
  };

  // Switching address mode has to actually change the address, or the mode is
  // a label that does nothing. Turning ID mode on mints an opaque slug (the
  // one thing that mode exists for); turning it back off returns the gallery
  // to a readable, title-derived one. Both change the public URL, which is
  // the admin's explicit intent here — the mode picker says as much.
  if (mapped.slug_mode) {
    const { data: current } = await supabase
      .from('galleries')
      .select('slug, slug_mode, title, session_date, is_public, view_password')
      .eq('id', id)
      .single();

    if (current && current.slug_mode !== mapped.slug_mode) {
      if (mapped.slug_mode === 'id') {
        mapped.slug = await allocateSlug(env, { mode: 'id' });
      } else if (mapped.slug_mode === 'auto' && current.slug_mode === 'id') {
        mapped.slug = await allocateSlug(env, {
          mode: 'auto',
          title: mapped.title ?? current.title,
          sessionDate: mapped.session_date ?? current.session_date,
          isPrivate: mapped.is_public !== undefined ? !mapped.is_public : !current.is_public,
        });
      }
    } else if (mapped.slug_mode === 'id') {
      // Already an ID gallery: nothing the edit form sends may overwrite the
      // address, since there is no field for choosing one in that mode.
      delete mapped.slug;
    }

    // The address gives nothing away, so the password is the only thing
    // standing between a stray link and the photos.
    const nextPassword = mapped.view_password !== undefined ? mapped.view_password : current?.view_password;
    if (mapped.slug_mode === 'id' && !nextPassword) {
      const err = new Error('A private ID gallery needs a viewing password.');
      err.status = 400;
      throw err;
    }
  }

  // Newly-featured galleries join at the end of the featured order, so
  // admins only ever need to reorder deliberately, not on every feature.
  if (mapped.featured === true) {
    const { data: current } = await supabase.from('galleries').select('featured_order').eq('id', id).single();
    if (current && current.featured_order == null) {
      const { data: maxRow } = await supabase
        .from('galleries')
        .select('featured_order')
        .not('featured_order', 'is', null)
        .order('featured_order', { ascending: false })
        .limit(1)
        .maybeSingle();
      mapped.featured_order = (maxRow?.featured_order ?? -1) + 1;
    }
  }

  const { data, error } = await supabase
    .from('galleries')
    .update(mapped)
    .eq('id', id)
    .select()
    .single();

  if (error) throwGalleryUpdateError(error);
  return data;
}

/**
 * Admin-only: sets homepage/listing display order for currently-featured
 * galleries from a fully-specified ordered list of their ids. Rejects
 * anything that doesn't exactly match the actual featured set.
 */
export async function reorderFeaturedGalleries(env, galleryIds) {
  if (!Array.isArray(galleryIds) || galleryIds.length === 0) {
    const err = new Error('galleryIds[] is required');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: existing, error: fetchError } = await supabase
    .from('galleries')
    .select('id')
    .eq('featured', true);
  if (fetchError) throw new Error(fetchError.message);

  const existingIds = new Set((existing || []).map((g) => g.id));
  const uniqueIds = new Set(galleryIds);
  if (uniqueIds.size !== galleryIds.length || galleryIds.length !== existingIds.size || !galleryIds.every((id) => existingIds.has(id))) {
    const err = new Error('galleryIds must be a non-repeating list matching all currently-featured galleries exactly.');
    err.status = 400;
    throw err;
  }

  const results = await Promise.all(
    galleryIds.map((id, index) => supabase.from('galleries').update({ featured_order: index }).eq('id', id))
  );
  const failed = results.find((r) => r.error);
  if (failed) throw new Error(failed.error.message);

  const { data, error } = await supabase.from('galleries').select('*, photos(count)').in('id', galleryIds);
  if (error) throw new Error(error.message);
  return (data || []).map((g) => ({ ...g, photo_count: g.photos?.[0]?.count ?? 0, photos: undefined }));
}

export async function deleteGallery(env, id) {
  const supabase = getSupabaseAdmin(env);

  const { data: photos, error: photosError } = await supabase
    .from('photos')
    .select('preview_key, archive_key')
    .eq('gallery_id', id);
  if (photosError) throw new Error(photosError.message);

  if (photos?.length) {
    try {
      await Promise.all([
        deleteObjects(env, { bucket: 'r2', keys: photos.map((p) => p.preview_key) }),
        deleteObjects(env, { bucket: 'b2', keys: photos.map((p) => p.archive_key) }),
      ]);
    } catch (err) {
      // Storage cleanup failing shouldn't block removing the gallery record;
      // surface it so the admin knows objects may be orphaned in R2/B2.
      const failure = new Error(`Gallery deleted, but storage cleanup failed: ${err.message}`);
      await supabase.from('galleries').delete().eq('id', id);
      failure.status = 207;
      throw failure;
    }
  }

  const { error } = await supabase.from('galleries').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function registerPhotos(env, { galleryId, photos }) {
  if (!galleryId || !Array.isArray(photos) || photos.length === 0) {
    throw new Error('galleryId and photos[] are required');
  }

  const supabase = getSupabaseAdmin(env);

  const { data: gallery, error: galleryError } = await supabase
    .from('galleries')
    .select('id, cover_preview_url')
    .eq('id', galleryId)
    .single();

  if (galleryError || !gallery) {
    throw new Error(galleryError?.message || 'Gallery not found');
  }

  const { count } = await supabase
    .from('photos')
    .select('id', { count: 'exact', head: true })
    .eq('gallery_id', galleryId);

  const startOrder = count || 0;

  const rows = photos.map((photo, index) => ({
    gallery_id: galleryId,
    filename: photo.filename,
    preview_url: photo.previewUrl || photo.preview_url,
    preview_key: photo.previewKey || photo.preview_key,
    archive_key: photo.archiveKey || photo.archive_key,
    archive_bucket: photo.archiveBucket || photo.archive_bucket || env.B2_BUCKET_NAME || 'editgenlx',
    mime_type: photo.mimeType || photo.mime_type || null,
    width: photo.width ?? null,
    height: photo.height ?? null,
    file_size_bytes: photo.fileSizeBytes ?? photo.file_size_bytes ?? null,
    preview_size_bytes: photo.previewSizeBytes ?? photo.preview_size_bytes ?? null,
    player_name: photo.playerName || photo.player_name || null,
    player_number: photo.playerNumber || photo.player_number || null,
    team_name: photo.teamName || photo.team_name || null,
    tags: photo.tags || [],
    sort_order: photo.sortOrder ?? photo.sort_order ?? startOrder + index,
  }));

  const { data, error } = await supabase.from('photos').insert(rows).select();
  if (error) throw new Error(error.message);

  if (!gallery.cover_preview_url && data?.[0]?.preview_url) {
    await supabase
      .from('galleries')
      .update({ cover_preview_url: data[0].preview_url })
      .eq('id', galleryId);
  }

  return data;
}

export async function listGalleryPhotos(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('gallery_id', galleryId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Admin-only: sets photo display order for a gallery from a fully-specified
 * ordered list of that gallery's photo ids. Rejects anything that doesn't
 * exactly match the gallery's actual photo set, rather than silently
 * reordering a partial/foreign list.
 */
/** A section name, normalized: trimmed, collapsed whitespace, capped. */
function normalizeSection(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
}

/**
 * Admin: put photos into sections (or take them out).
 *
 * Sections are `photos.tags` — the column has been there since 001 and until
 * now nothing wrote to it. A photo can be in several at once, which is the
 * point: one shot of a player during the second half belongs in both
 * "Players" and "Halftime", and forcing a single category would make an
 * admin choose which half of the audience finds it.
 *
 * `mode` is 'add', 'remove' or 'replace'. Bulk by design — sorting a
 * homecoming shoot means selecting forty photos and pressing one button, not
 * opening forty editors.
 */
export async function setPhotoSections(env, galleryId, { photoIds, sections, mode = 'add' }) {
  const ids = [...new Set((photoIds || []).filter(Boolean))];
  const names = [...new Set((sections || []).map(normalizeSection).filter(Boolean))];

  if (!galleryId || !ids.length) {
    const err = new Error('galleryId and photoIds[] are required');
    err.status = 400;
    throw err;
  }
  if (!['add', 'remove', 'replace'].includes(mode)) {
    const err = new Error("mode must be 'add', 'remove' or 'replace'");
    err.status = 400;
    throw err;
  }
  if (mode !== 'replace' && !names.length) {
    const err = new Error('sections[] is required');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  // Every tag already used in this gallery, so a section typed as
  // "halftime" joins the existing "Halftime" instead of becoming a second
  // chip beside it. Same reasoning as the gallery-type suggestions above:
  // free text is right, but free text drifts.
  const { data: allPhotos, error: vocabError } = await supabase
    .from('photos')
    .select('tags')
    .eq('gallery_id', galleryId);
  if (vocabError) throw new Error(vocabError.message);

  const canonical = new Map();
  for (const row of allPhotos || []) {
    for (const tag of row.tags || []) canonical.set(tag.toLowerCase(), tag);
  }
  const resolved = [...new Set(names.map((name) => canonical.get(name.toLowerCase()) || name))];

  // Scoped to the gallery in the read, so a photo id from somewhere else
  // can't be edited by passing it in with a gallery the caller can reach.
  const { data: photos, error } = await supabase
    .from('photos')
    .select('id, tags')
    .eq('gallery_id', galleryId)
    .in('id', ids);
  if (error) throw new Error(error.message);

  const results = await Promise.all((photos || []).map((photo) => {
    const current = photo.tags || [];
    let next;
    if (mode === 'replace') next = resolved;
    else if (mode === 'remove') {
      const drop = new Set(resolved.map((tag) => tag.toLowerCase()));
      next = current.filter((tag) => !drop.has(tag.toLowerCase()));
    } else next = [...new Set([...current, ...resolved])];
    return supabase.from('photos').update({ tags: next }).eq('id', photo.id).select('id, tags').single();
  }));

  const failed = results.find((r) => r.error);
  if (failed) throw new Error(failed.error.message);

  return { photos: results.map((r) => r.data) };
}

export async function reorderGalleryPhotos(env, galleryId, photoIds) {
  if (!galleryId || !Array.isArray(photoIds) || photoIds.length === 0) {
    const err = new Error('galleryId and photoIds[] are required');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: existing, error: fetchError } = await supabase
    .from('photos')
    .select('id')
    .eq('gallery_id', galleryId);
  if (fetchError) throw new Error(fetchError.message);

  const existingIds = new Set((existing || []).map((p) => p.id));
  const uniqueIds = new Set(photoIds);
  if (uniqueIds.size !== photoIds.length || photoIds.length !== existingIds.size || !photoIds.every((id) => existingIds.has(id))) {
    const err = new Error("photoIds must be a non-repeating list matching this gallery's photos exactly.");
    err.status = 400;
    throw err;
  }

  const { error: updateError } = await Promise.all(
    photoIds.map((id, index) => supabase.from('photos').update({ sort_order: index }).eq('id', id))
  ).then(
    (results) => ({ error: results.find((r) => r.error)?.error }),
  );
  if (updateError) throw new Error(updateError.message);

  return listGalleryPhotos(env, galleryId);
}

/**
 * Admin-only: permanently deletes one photo — its storage objects (preview +
 * archive) and its DB row. `photo_favorites`/`photo_purchases` rows cascade
 * automatically via FK. If the photo was the gallery's cover or part of its
 * hero rotation, clears those references too, so the gallery never keeps
 * pointing at an image that no longer exists.
 */
export async function deletePhoto(env, photoId) {
  const supabase = getSupabaseAdmin(env);

  const { data: photo, error: photoError } = await supabase
    .from('photos')
    .select('id, gallery_id, preview_key, archive_key, preview_url')
    .eq('id', photoId)
    .single();

  if (photoError || !photo) {
    const err = new Error('Photo not found');
    err.status = 404;
    throw err;
  }

  let storageError = null;
  try {
    await Promise.all([
      deleteObjects(env, { bucket: 'r2', keys: [photo.preview_key] }),
      deleteObjects(env, { bucket: 'b2', keys: [photo.archive_key] }),
    ]);
  } catch (err) {
    storageError = err;
  }

  const { error } = await supabase.from('photos').delete().eq('id', photoId);
  if (error) throw new Error(error.message);

  const { data: gallery } = await supabase
    .from('galleries')
    .select('id, cover_preview_url, hero_photo_urls, hero_photo_positions')
    .eq('id', photo.gallery_id)
    .single();

  if (gallery) {
    const updates = {};
    if (gallery.cover_preview_url === photo.preview_url) {
      updates.cover_preview_url = null;
    }
    const heroIndex = (gallery.hero_photo_urls || []).indexOf(photo.preview_url);
    if (heroIndex !== -1) {
      updates.hero_photo_urls = gallery.hero_photo_urls.filter((_, i) => i !== heroIndex);
      updates.hero_photo_positions = (gallery.hero_photo_positions || []).filter((_, i) => i !== heroIndex);
    }
    if (Object.keys(updates).length) {
      await supabase.from('galleries').update(updates).eq('id', gallery.id);
    }
  }

  if (storageError) {
    const failure = new Error(`Photo deleted, but storage cleanup failed: ${storageError.message}`);
    failure.status = 207;
    throw failure;
  }

  return { ok: true };
}

/** Sentinel: an elite-access download deliberately skips the per-gallery cap. */
class SkipDownloadLimit extends Error {}

/**
 * Verify PIN / purchase / assignment, then return a short-lived B2 download URL.
 */
export async function authorizePhotoDownload(env, {
  photoId,
  accessPin,
  guestPassword = null,
  userId = null,
  email = null,
  shareToken = null,
}) {
  const supabase = getSupabaseAdmin(env);

  const { data: photo, error: photoError } = await supabase
    .from('photos')
    .select('id, archive_key, filename, gallery_id, galleries(id, access_pin, access_pin_expires_at, claimed_by_user_id, claimed_by_email, guest_access_enabled, guest_password, status, is_public, allow_public_downloads, elite_access)')
    .eq('id', photoId)
    .single();

  if (photoError || !photo) {
    throw new Error('Photo not found');
  }

  const gallery = photo.galleries;
  let allowed = false;
  // Elite galleries: the client who paid for the shoot (or anyone they were
  // granted access with) pulls full-res without spending credits and without
  // being capped by download_limit. Set below once ownership is established.
  let eliteBypass = false;
  // True when this photo was bought or unlocked with a credit. The gallery's
  // download_limit caps the *included* downloads, so anything already paid
  // for must not be blocked by it — otherwise spending a credit could charge
  // the buyer and then refuse the file.
  let paidEntitlement = false;

  if (gallery?.status === 'online' && gallery?.is_public && gallery?.allow_public_downloads) {
    allowed = true;
  }

  if (accessPin && gallery?.access_pin && accessPin === gallery.access_pin) {
    const pinExpired = gallery.access_pin_expires_at
      ? new Date(gallery.access_pin_expires_at) < new Date()
      : false;
    allowed = allowed || !pinExpired;
  }

  if (
    !allowed &&
    guestPassword &&
    gallery?.guest_access_enabled &&
    gallery?.guest_password &&
    guestPassword === gallery.guest_password
  ) {
    allowed = true;
  }

  const isClaimedOwner =
    (!!userId && gallery?.claimed_by_user_id === userId) ||
    (!!email && gallery?.claimed_by_email?.toLowerCase() === email.toLowerCase());

  if (isClaimedOwner) {
    allowed = true;
    eliteBypass = !!gallery?.elite_access;
  }

  if (!allowed && (userId || email)) {
    const orParts = [];
    if (userId) orParts.push(`user_id.eq.${userId}`);
    if (email) orParts.push(`email.eq.${email.toLowerCase()}`);
    const { data: access } = await supabase
      .from('gallery_access')
      .select('id, access_type, photo_ids, expires_at')
      .eq('gallery_id', photo.gallery_id)
      .or(orParts.join(','))
      .maybeSingle();

    if (access && (!access.expires_at || new Date(access.expires_at) > new Date())) {
      if (access.access_type === 'full') allowed = true;
      if (access.access_type === 'selected' && (access.photo_ids || []).includes(photoId)) {
        allowed = true;
      }
      if (allowed) eliteBypass = !!gallery?.elite_access;
    }
  }

  if (!allowed && shareToken) {
    const { data: share } = await supabase
      .from('gallery_shares')
      .select('gallery_id, access_type, photo_ids, expires_at, max_views, view_count, revoked_at')
      .eq('token', shareToken)
      .maybeSingle();

    const shareValid =
      share &&
      !share.revoked_at &&
      share.gallery_id === photo.gallery_id &&
      (!share.expires_at || new Date(share.expires_at) > new Date()) &&
      (share.max_views == null || share.view_count < share.max_views);

    if (shareValid) {
      if (share.access_type === 'full') allowed = true;
      if (share.access_type === 'selected' && (share.photo_ids || []).includes(photoId)) {
        allowed = true;
      }
      // 'preview' share links are view-only and never authorize a download.
    }
  }

  // Paid entitlement: bought outright, or unlocked with a download credit.
  // Checked even when access was already granted some other way, because it
  // decides whether the gallery's included-download cap applies below.
  if (userId || email) {
    let purchaseQuery = supabase
      .from('photo_purchases')
      .select('id, expires_at')
      .eq('photo_id', photoId)
      // An express entitlement is time-boxed; a bundle, credit or outright
      // purchase has a null deadline and never lapses. Filtering here rather
      // than after the fetch means a lapsed row can't authorize anything.
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .limit(1);

    if (userId) purchaseQuery = purchaseQuery.eq('user_id', userId);
    else if (email) purchaseQuery = purchaseQuery.eq('email', email);

    const { data: purchase, error: purchaseError } = await purchaseQuery.maybeSingle();
    // Never swallowed: a failure here reads downstream as "they haven't paid
    // for this", which then refuses the download of a photo they own with a
    // message about the gallery's included-download cap. Loud in the log
    // beats silently wrong.
    if (purchaseError) {
      console.error('[downloads] entitlement lookup failed:', purchaseError.message);
    }
    if (purchase) {
      allowed = true;
      paidEntitlement = true;
    }
  }

  if (!allowed) {
    const err = new Error('Not authorized to download this photo');
    err.status = 403;
    // Lets the gallery UI offer "buy this photo" / "use a credit" instead of
    // showing a dead end.
    err.code = 'purchase_required';
    throw err;
  }

  // Fail OPEN if the migration 010 function/columns aren't live yet (e.g.
  // this code deployed slightly ahead of the SQL being run) — a missing
  // download-limit check is far less costly than blocking every download.
  try {
    if (eliteBypass || paidEntitlement) throw new SkipDownloadLimit();
    const { data: limitResult, error: limitError } = await supabase
      .rpc('increment_gallery_downloads', { p_gallery_id: photo.gallery_id })
      .single();
    if (limitError) throw new Error(limitError.message);
    if (limitResult && limitResult.allowed === false) {
      const err = new Error(
        // A cap of 0 is a gallery that never included any free downloads —
        // "all been used" describes an allowance that was spent, and sends
        // someone hunting for downloads they never had.
        limitResult.limit_value === 0
          ? 'This gallery doesn’t include any free downloads. Use a download credit or buy the photo.'
          : `This gallery's ${limitResult.limit_value} included downloads have all been used.`
      );
      err.status = 403;
      // Lets the gallery offer a credit or a purchase instead of a dead end —
      // both routes bypass this cap, since they're paid for separately.
      err.code = 'download_limit_reached';
      throw err;
    }
  } catch (err) {
    if (err.status === 403) throw err;
    if (!(err instanceof SkipDownloadLimit)) {
      console.error('[downloads] download-limit check failed, allowing download:', err.message);
    }
  }

  const { downloadUrl, expiresIn } = await createArchiveDownloadUrl(env, {
    archiveKey: photo.archive_key,
    filename: photo.filename,
  });

  return {
    downloadUrl,
    expiresIn,
    filename: photo.filename,
  };
}

export async function isUserAdmin(env, user) {
  if (!user) return false;
  const supabase = getSupabaseAdmin(env);
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const adminEmails = String(env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return (
    profile?.role === 'admin' ||
    (user.email && adminEmails.includes(user.email.toLowerCase()))
  );
}

export async function verifyAdminUser(env, accessToken, ipAddress = null) {
  const user = await getAuthedUser(env, accessToken, ipAddress);

  if (!(await isUserAdmin(env, user))) {
    const err = new Error('Admin access required. Set profiles.role = admin or ADMIN_EMAILS.');
    err.status = 403;
    throw err;
  }

  return user;
}

export { slugify };
