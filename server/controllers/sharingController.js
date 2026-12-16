import { getSupabaseAdmin } from '../config/supabase.js';
import { noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { galleryInviteEmail } from '../lib/emailTemplates.js';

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

const galleryFields = (extras = '') => `
  id, title, slug, description, gallery_type, session_date,
  cover_preview_url, status, team_name, created_at,
  ${extras}`;

const GALLERY_FIELDS = `
  id, title, slug, description, gallery_type, session_date,
  cover_preview_url, status, team_name, created_at,
  photos (
    id, filename, preview_url, preview_key, mime_type,
    width, height, player_name, player_number, team_name,
    tags, sort_order, created_at
  )
`;

async function loadGalleryForAuthCheck(supabase, galleryId) {
  const { data, error } = await supabase
    .from('galleries')
    .select('id, claimed_by_user_id')
    .eq('id', galleryId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * A gallery's "owner" (claimed_by_user_id) and anyone with a full-access
 * grant can manage its sharing settings; admins always can.
 */
export async function assertCanManageSharing(env, galleryId, user, isAdmin = false) {
  if (isAdmin) return;
  const supabase = getSupabaseAdmin(env);
  const gallery = await loadGalleryForAuthCheck(supabase, galleryId);
  if (!gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }
  if (gallery.claimed_by_user_id === user.id) return;

  const { data: access } = await supabase
    .from('gallery_access')
    .select('access_type, expires_at')
    .eq('gallery_id', galleryId)
    .or(`user_id.eq.${user.id},email.eq.${(user.email || '').toLowerCase()}`)
    .maybeSingle();

  if (access?.access_type === 'full' && (!access.expires_at || new Date(access.expires_at) > new Date())) return;

  const err = new Error('You do not have permission to manage sharing for this gallery');
  err.status = 403;
  throw err;
}

export async function createShareLink(env, {
  galleryId,
  userId,
  accessType = 'full',
  photoIds = null,
  expiresInDays = null,
  maxViews = null,
  label = null,
}) {
  if (!galleryId) throw new Error('galleryId is required');
  const supabase = getSupabaseAdmin(env);

  const expiresAt = expiresInDays
    ? new Date(Date.now() + Number(expiresInDays) * 24 * 60 * 60 * 1000).toISOString()
    : null;

  const { data, error } = await supabase
    .from('gallery_shares')
    .insert({
      gallery_id: galleryId,
      access_type: accessType,
      photo_ids: accessType === 'selected' ? photoIds : null,
      expires_at: expiresAt,
      max_views: maxViews || null,
      label: label || null,
      created_by: userId || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listShareLinks(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_shares')
    .select('*')
    .eq('gallery_id', galleryId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function revokeShareLink(env, shareId, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_shares')
    .update({ revoked_at: new Date().toISOString() })
    .eq('id', shareId)
    .eq('gallery_id', galleryId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function inviteByEmail(env, {
  galleryId,
  email,
  accessType = 'full',
  photoIds = null,
  expiresInDays = null,
}) {
  if (!galleryId || !email) throw new Error('galleryId and email are required');
  const supabase = getSupabaseAdmin(env);

  const expiresAt = expiresInDays
    ? new Date(Date.now() + Number(expiresInDays) * 24 * 60 * 60 * 1000).toISOString()
    : null;

  // Stored by email only: the dashboard/API already resolve access by
  // email (`gallery_access.email`), so no auth-admin user lookup is needed
  // here. If/when that email signs in, RLS and listMyGalleries() match it.
  const { data, error } = await supabase
    .from('gallery_access')
    .upsert(
      {
        gallery_id: galleryId,
        email: email.toLowerCase(),
        access_type: accessType,
        photo_ids: accessType === 'selected' ? photoIds : null,
        expires_at: expiresAt,
      },
      { onConflict: 'gallery_id,email' }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);

  try {
    const { data: gallery } = await supabase
      .from('galleries')
      .select('title, slug')
      .eq('id', galleryId)
      .maybeSingle();

    if (gallery) {
      const galleryUrl = `${env.SITE_URL}/galleries/${gallery.slug}`;
      const replyTo = supportReplyTo(env);
      await sendEmail(env, {
        to: email,
        from: noReplySender(env),
        replyTo,
        ...galleryInviteEmail({
          title: gallery.title,
          galleryUrl,
          email: email.toLowerCase(),
          expiresAt,
          contact: replyTo,
        }),
      });
    }
  } catch (err) {
    console.error('[sharing] Failed to send invite email:', err.message);
  }

  return data;
}

export async function listAccessGrants(env, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('gallery_access')
    .select('*')
    .eq('gallery_id', galleryId)
    .order('granted_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function revokeAccessGrant(env, accessId, galleryId) {
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase
    .from('gallery_access')
    .delete()
    .eq('id', accessId)
    .eq('gallery_id', galleryId);

  if (error) throw new Error(error.message);
  return { ok: true };
}

/**
 * Resolve a share token to the (possibly photo-filtered) gallery it grants
 * access to, and record a view. Used by the public /shared/:token page.
 */
export async function resolveSharedGallery(env, token) {
  if (!token) {
    const err = new Error('Missing share token');
    err.status = 400;
    throw err;
  }
  const supabase = getSupabaseAdmin(env);

  const { data: share, error: shareError } = await supabase
    .from('gallery_shares')
    .select('id, gallery_id, access_type, photo_ids, expires_at, max_views, view_count, revoked_at, label')
    .eq('token', token)
    .maybeSingle();

  if (shareError) throw new Error(shareError.message);
  if (!share || share.revoked_at) {
    const err = new Error('This share link is no longer valid');
    err.status = 404;
    throw err;
  }
  if (share.expires_at && new Date(share.expires_at) < new Date()) {
    const err = new Error('This share link has expired');
    err.status = 410;
    throw err;
  }
  if (share.max_views != null && share.view_count >= share.max_views) {
    const err = new Error('This share link has reached its view limit');
    err.status = 410;
    throw err;
  }

  const photoFields = GALLERY_FIELDS.slice(GALLERY_FIELDS.indexOf('photos ('));
  const { data: gallery, error: galleryError } = await selectWithOptionalColumns((fields) => supabase
    .from('galleries')
    .select(galleryFields(fields) + photoFields)
    .eq('id', share.gallery_id)
    .single());

  if (galleryError || !gallery) {
    const err = new Error('Gallery not found');
    err.status = 404;
    throw err;
  }

  if (gallery.photos) {
    let photos = [...gallery.photos].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    if (share.access_type === 'selected' && Array.isArray(share.photo_ids)) {
      const allowed = new Set(share.photo_ids);
      photos = photos.filter((p) => allowed.has(p.id));
    }
    gallery.photos = photos;
  }

  await supabase
    .from('gallery_shares')
    .update({ view_count: (share.view_count || 0) + 1 })
    .eq('id', share.id);

  return { gallery, share: { label: share.label, accessType: share.access_type } };
}
