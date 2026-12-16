import { getSupabaseAdmin } from '../config/supabase.js';
import { isEmailMfaEnabled, isSessionMfaCleared, sessionKeyFor } from './mfaController.js';

function normalizeIpAddress(value) {
  if (!value) return null;
  const first = String(value).split(',')[0].trim();
  if (!first) return null;
  return first.replace(/^::ffff:/i, '');
}

export async function getAuthedUser(env, accessToken, ipAddress = null, { skipMfaGate = false } = {}) {
  if (!accessToken) {
    const err = new Error('Missing authorization token');
    err.status = 401;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    const err = new Error('Unauthorized');
    err.status = 401;
    throw err;
  }

  const normalizedIp = normalizeIpAddress(ipAddress);
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('phone')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) throw new Error(profileError.message);

  const { data: isBanned, error: banError } = await supabase.rpc('is_user_banned', {
    p_user_id: user.id,
    p_email: user.email || null,
    p_phone: profile?.phone || null,
    p_ip: normalizedIp || null,
  });

  if (banError) throw new Error(banError.message);
  if (isBanned) {
    const err = new Error('Your account has been blocked from this site.');
    err.status = 403;
    throw err;
  }

  /**
   * Email MFA, enforced here rather than in the sign-in screen.
   *
   * A second factor checked only in the browser is flow control, not
   * security: the access token is already valid the moment the password
   * check passes, so closing the tab at the code prompt leaves a working
   * session behind. Gating at the point every authenticated request passes
   * through is what makes it mean something.
   *
   * Only ever applies to accounts that switched it on, and the two routes
   * that send and check the code pass `skipMfaGate` — otherwise clearing MFA
   * would require having already cleared it.
   */
  if (!skipMfaGate && (await isEmailMfaEnabled(env, user.id))) {
    const sessionKey = await sessionKeyFor(accessToken);
    if (!(await isSessionMfaCleared(env, user.id, sessionKey))) {
      const err = new Error('Enter the verification code sent to your email to continue.');
      err.status = 401;
      // The client branches on this to show the code screen instead of
      // treating it as a dead session and signing the person out.
      err.code = 'mfa_required';
      throw err;
    }
  }

  return user;
}

export async function getMyProfile(env, user) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, full_name, username, avatar_url, phone, email_notifications, marketing_opt_in, language, timezone, download_credits, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  // Read separately rather than adding it to the select above: this column
  // arrives with migration 035, and a select naming a column that isn't there
  // yet fails the whole request — which would take the account page down for
  // everyone until the SQL was run.
  if (data) return { ...data, email: user.email, email_mfa_enabled: await isEmailMfaEnabled(env, user.id) };

  // Profile row should exist via the on_auth_user_created trigger, but create
  // one defensively if it doesn't (e.g. accounts created before the trigger).
  const meta = user.user_metadata || {};
  const { data: created, error: createError } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      full_name: meta.full_name || user.email,
      phone: meta.phone || null,
      marketing_opt_in: !!meta.marketing_opt_in,
      role: 'client',
    })
    .select('id, role, full_name, username, avatar_url, phone, email_notifications, marketing_opt_in, language, timezone, download_credits, created_at, updated_at')
    .single();

  if (createError) throw new Error(createError.message);
  return { ...created, email: user.email };
}

export async function updateMyProfile(env, user, updates) {
  const supabase = getSupabaseAdmin(env);
  const mapped = {
    ...(updates.full_name !== undefined ? { full_name: updates.full_name } : {}),
    ...(updates.username !== undefined ? { username: updates.username || null } : {}),
    ...(updates.avatar_url !== undefined ? { avatar_url: updates.avatar_url } : {}),
    ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
    ...(updates.email_notifications !== undefined ? { email_notifications: !!updates.email_notifications } : {}),
    ...(updates.marketing_opt_in !== undefined ? { marketing_opt_in: !!updates.marketing_opt_in } : {}),
    ...(updates.language !== undefined ? { language: updates.language } : {}),
    ...(updates.timezone !== undefined ? { timezone: updates.timezone } : {}),
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(mapped)
    .eq('id', user.id)
    .select('id, role, full_name, username, avatar_url, phone, email_notifications, marketing_opt_in, language, timezone, download_credits, created_at, updated_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      const err = new Error('That username is already taken.');
      err.status = 409;
      throw err;
    }
    throw new Error(error.message);
  }
  return { ...data, email: user.email };
}

/**
 * Whether a signed-in user may view/manage a non-public gallery: they claimed
 * it directly, or an admin granted them an (unexpired) access row.
 */
export async function userHasGalleryAccess(env, user, galleryId, claimedByUserId) {
  if (claimedByUserId && claimedByUserId === user.id) return true;
  const supabase = getSupabaseAdmin(env);
  const { data } = await supabase
    .from('gallery_access')
    .select('expires_at')
    .eq('gallery_id', galleryId)
    .or(`user_id.eq.${user.id},email.eq.${(user.email || '').toLowerCase()}`)
    .maybeSingle();
  if (!data) return false;
  if (data.expires_at && new Date(data.expires_at) < new Date()) return false;
  return true;
}

/**
 * Galleries visible to this user as a client: ones they claimed directly,
 * or ones an admin explicitly granted them access to via gallery_access.
 */
export async function listMyGalleries(env, user) {
  const supabase = getSupabaseAdmin(env);

  const [{ data: claimed, error: claimedError }, { data: access, error: accessError }] = await Promise.all([
    supabase
      .from('galleries')
      .select('*, photos(count)')
      .eq('claimed_by_user_id', user.id),
    supabase
      .from('gallery_access')
      .select('access_type, photo_ids, expires_at, galleries(*, photos(count))')
      .or(`user_id.eq.${user.id},email.eq.${(user.email || '').toLowerCase()}`),
  ]);

  if (claimedError) throw new Error(claimedError.message);
  if (accessError) throw new Error(accessError.message);

  const byId = new Map();
  for (const gallery of claimed || []) {
    byId.set(gallery.id, { ...gallery, photo_count: gallery.photos?.[0]?.count ?? 0, photos: undefined, access_type: 'owner' });
  }
  for (const row of access || []) {
    const gallery = row.galleries;
    if (!gallery) continue;
    if (row.expires_at && new Date(row.expires_at) < new Date()) continue;
    if (!byId.has(gallery.id)) {
      byId.set(gallery.id, {
        ...gallery,
        photo_count: gallery.photos?.[0]?.count ?? 0,
        photos: undefined,
        access_type: row.access_type,
      });
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
}
