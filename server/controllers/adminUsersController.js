import { getSupabaseAdmin } from '../config/supabase.js';
import { noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { passwordResetEmail } from '../lib/emailTemplates.js';
import { passwordPolicyError } from '../lib/passwordPolicy.js';

/**
 * The admin help desk.
 *
 * Two things shape this file. First, most people who need help here have no
 * account at all: express and bundle buyers check out as guests, and booking
 * enquiries arrive before anyone signs up. A lookup that only searched
 * `auth.users` would miss the majority of "I can't get my photos" calls, so
 * every identity is keyed on **email** and an account is treated as one
 * possible attachment to it, not the other way round.
 *
 * Second, an admin on the phone needs the answer, not a place to start
 * looking. So the detail call returns everything about a person in one round
 * trip — orders, galleries, credits, refunds, bookings, bans, sign-in history
 * — rather than making the panel fetch each tab as it's opened.
 */

const MAX_AUTH_USERS = 2000;
const AUTH_PAGE_SIZE = 200;

/** A ban is only real while it is active and unexpired. */
function banIsLive(ban) {
  if (!ban?.is_active) return false;
  return !ban.expires_at || new Date(ban.expires_at) > new Date();
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

/**
 * Escapes a value for interpolation into a PostgREST `.or()` filter string.
 * `,`, `(` and `)` are that syntax's clause delimiters, so an unescaped one
 * in user-supplied input (an admin-search query, an email) lets it inject
 * extra filter clauses. Wrapping in double quotes (PostgREST's own quoting
 * for filter values) with internal `\`/`"` escaped neutralizes them.
 */
function pgOrValue(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/**
 * Every ban row belonging to one person: the ones keyed directly on their
 * account or address, plus the phone and IP rows raised against them, which
 * carry no user_id of their own by design.
 */
function banFilters(userId, email) {
  return [
    userId ? `user_id.eq.${pgOrValue(userId)}` : null,
    email ? `email.eq.${pgOrValue(email)}` : null,
    userId ? `metadata->>subject_user_id.eq.${pgOrValue(userId)}` : null,
    email ? `metadata->>subject_email.eq.${pgOrValue(email)}` : null,
  ].filter(Boolean).join(',');
}

/**
 * Every auth user, paged out and cached per call.
 *
 * `listUsers` has no server-side search, so finding a user by email means
 * pulling the list and filtering here. That is fine at this site's scale and
 * capped so it can never become an unbounded loop; past the cap the admin
 * still finds people through profiles, purchases, and bookings.
 */
async function loadAuthUsers(supabase) {
  const users = [];
  for (let page = 1; users.length < MAX_AUTH_USERS; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: AUTH_PAGE_SIZE });
    if (error) throw new Error(error.message);
    const batch = data?.users || [];
    users.push(...batch);
    if (batch.length < AUTH_PAGE_SIZE) break;
  }
  return users;
}

function summarizeAuthUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email || null,
    phone: user.phone || null,
    email_confirmed_at: user.email_confirmed_at || user.confirmed_at || null,
    created_at: user.created_at || null,
    last_sign_in_at: user.last_sign_in_at || null,
    updated_at: user.updated_at || null,
    banned_until: user.banned_until || null,
    providers: user.app_metadata?.providers || (user.app_metadata?.provider ? [user.app_metadata.provider] : []),
    metadata: user.user_metadata || {},
  };
}

/**
 * Find people by any handle an admin is likely to have been given on the
 * phone: an email, a name, a username, a phone number, or a raw id pasted
 * from a receipt. Results merge accounts and account-less buyers into one
 * list, because the caller does not know which they are.
 */
export async function searchUsers(env, rawQuery, { limit = 25 } = {}) {
  const query = String(rawQuery || '').trim();
  if (query.length < 2) {
    const err = new Error('Enter at least 2 characters to search.');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const like = pgOrValue(`%${query.replace(/[%_]/g, (m) => `\\${m}`)}%`);
  const lower = query.toLowerCase();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(query);

  const [authUsers, profilesRes, purchasesRes, bookingsRes] = await Promise.all([
    loadAuthUsers(supabase).catch(() => []),
    supabase
      .from('profiles')
      .select('id, username, full_name, phone, role, account_status, download_credits, created_at')
      .or(`username.ilike.${like},full_name.ilike.${like},phone.ilike.${like}`)
      .limit(limit),
    supabase
      .from('purchases')
      .select('user_id, email, customer_name, created_at')
      .or(`email.ilike.${like},customer_name.ilike.${like}`)
      .order('created_at', { ascending: false })
      .limit(100),
    supabase
      .from('bookings')
      .select('client_email, client_name, client_phone, created_at')
      .or(`client_email.ilike.${like},client_name.ilike.${like},client_phone.ilike.${like}`)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  // Keyed by email where there is one, else by user id — an account with no
  // email address is vanishingly rare but must not collapse onto another.
  const byKey = new Map();
  const keyFor = (email, userId) => normalizeEmail(email) || `id:${userId}`;

  const add = (entry) => {
    const key = keyFor(entry.email, entry.userId);
    if (!key || key === 'id:undefined' || key === 'id:null') return;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, entry);
      return;
    }
    byKey.set(key, {
      ...existing,
      ...Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== null && v !== undefined)),
      hasAccount: existing.hasAccount || entry.hasAccount,
    });
  };

  const authById = new Map(authUsers.map((u) => [u.id, u]));

  for (const user of authUsers) {
    const email = normalizeEmail(user.email);
    const matches = (email && email.includes(lower))
      || (isUuid && user.id.toLowerCase() === lower)
      || String(user.user_metadata?.full_name || '').toLowerCase().includes(lower);
    if (!matches) continue;
    add({
      userId: user.id,
      email: user.email || null,
      name: user.user_metadata?.full_name || null,
      username: null,
      hasAccount: true,
      lastSignInAt: user.last_sign_in_at || null,
      createdAt: user.created_at || null,
    });
  }

  for (const profile of profilesRes.data || []) {
    const auth = authById.get(profile.id);
    add({
      userId: profile.id,
      email: auth?.email || null,
      name: profile.full_name || null,
      username: profile.username || null,
      role: profile.role || null,
      accountStatus: profile.account_status || null,
      credits: profile.download_credits ?? null,
      hasAccount: true,
      createdAt: profile.created_at || null,
    });
  }
  if (isUuid && !byKey.size) {
    const auth = authById.get(query);
    if (auth) {
      add({ userId: auth.id, email: auth.email || null, name: null, hasAccount: true });
    }
  }

  for (const purchase of purchasesRes.data || []) {
    if (!purchase.email && !purchase.user_id) continue;
    add({
      userId: purchase.user_id || null,
      email: purchase.email || null,
      name: purchase.customer_name || null,
      hasAccount: !!purchase.user_id,
      source: 'purchase',
    });
  }

  for (const booking of bookingsRes.data || []) {
    if (!booking.client_email) continue;
    add({
      userId: null,
      email: booking.client_email,
      name: booking.client_name || null,
      phone: booking.client_phone || null,
      hasAccount: false,
      source: 'booking',
    });
  }

  // Fill in the account link for guest-shaped hits whose email does have one.
  const authByEmail = new Map(authUsers.filter((u) => u.email).map((u) => [normalizeEmail(u.email), u]));
  const results = Array.from(byKey.values()).map((entry) => {
    const auth = entry.userId ? authById.get(entry.userId) : authByEmail.get(normalizeEmail(entry.email));
    if (!auth) return entry;
    return {
      ...entry,
      userId: auth.id,
      email: entry.email || auth.email,
      hasAccount: true,
      lastSignInAt: entry.lastSignInAt || auth.last_sign_in_at || null,
    };
  });

  // Live bans get flagged in the list, so an admin sees the likely answer to
  // "why can't they log in?" before opening anyone.
  const emails = results.map((r) => normalizeEmail(r.email)).filter(Boolean);
  const userIds = results.map((r) => r.userId).filter(Boolean);
  let bans = [];
  if (emails.length || userIds.length) {
    const filters = [];
    if (emails.length) filters.push(`email.in.(${emails.map((e) => `"${e}"`).join(',')})`);
    if (userIds.length) filters.push(`user_id.in.(${userIds.join(',')})`);
    const { data } = await supabase
      .from('user_account_bans')
      .select('user_id, email, is_active, expires_at')
      .or(filters.join(','));
    bans = (data || []).filter(banIsLive);
  }

  return {
    users: results
      .map((entry) => ({
        ...entry,
        banned: bans.some(
          (b) => (b.user_id && b.user_id === entry.userId) || (b.email && b.email === normalizeEmail(entry.email))
        ),
      }))
      .sort((a, b) => Number(b.hasAccount) - Number(a.hasAccount))
      .slice(0, limit),
  };
}

/**
 * Everything known about one person, in a single call.
 *
 * Identified by user id, email, or both — a guest buyer has only the email,
 * and a signed-up client may have changed theirs, so records are gathered on
 * whichever handles are available rather than assuming one is authoritative.
 */
export async function getUserDetail(env, { userId = null, email = null } = {}) {
  const supabase = getSupabaseAdmin(env);
  const cleanEmail = normalizeEmail(email);

  if (!userId && !cleanEmail) {
    const err = new Error('A user id or email address is required.');
    err.status = 400;
    throw err;
  }

  let authUser = null;
  if (userId) {
    const { data } = await supabase.auth.admin.getUserById(userId);
    authUser = data?.user || null;
  }
  if (!authUser && cleanEmail) {
    const users = await loadAuthUsers(supabase).catch(() => []);
    authUser = users.find((u) => normalizeEmail(u.email) === cleanEmail) || null;
  }

  const resolvedId = authUser?.id || userId || null;
  const resolvedEmail = normalizeEmail(authUser?.email) || cleanEmail;

  // Purchases, bookings and refunds all carry a bare email for guest orders,
  // so each is matched on the account *and* the address.
  const orFilter = (userColumn, emailColumn) => {
    const parts = [];
    if (resolvedId) parts.push(`${userColumn}.eq.${resolvedId}`);
    if (resolvedEmail) parts.push(`${emailColumn}.eq.${resolvedEmail}`);
    return parts.join(',');
  };

  const [
    profileRes, purchasesRes, refundsRes, bookingsRes, galleriesRes,
    accessRes, ledgerRes, bansRes, factorsRes,
  ] = await Promise.all([
    resolvedId
      ? supabase.from('profiles').select('*').eq('id', resolvedId).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from('purchases')
      .select('id, kind, status, product_name, amount_total, currency, credits_granted, credits_used, download_count, download_limit, expires_at, refunded_amount_cents, refunded_at, payment_method, discount_code, gallery_id, created_at, paid_at, email, customer_name, access_token')
      .or(orFilter('user_id', 'email'))
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('refund_requests')
      .select('id, purchase_id, reason_code, details, preferred_outcome, status, admin_notes, created_at, resolved_at')
      .or(orFilter('user_id', 'email'))
      .order('created_at', { ascending: false })
      .limit(25),
    resolvedEmail
      ? supabase
        .from('bookings')
        .select('id, status, package, event_type, event_date, location, payment_status, amount_cents, created_at, client_phone')
        .eq('client_email', resolvedEmail)
        .order('created_at', { ascending: false })
        .limit(25)
      : Promise.resolve({ data: [] }),
    resolvedId
      ? supabase
        .from('galleries')
        .select('id, title, slug, status, is_public, session_date, expires_at, download_count, download_limit, view_password, photos(count)')
        .eq('claimed_by_user_id', resolvedId)
      : Promise.resolve({ data: [] }),
    resolvedId || resolvedEmail
      ? supabase
        .from('gallery_access')
        .select('id, access_type, expires_at, galleries(id, title, slug, status)')
        .or(orFilter('user_id', 'email'))
      : Promise.resolve({ data: [] }),
    resolvedId
      ? supabase
        .from('credit_ledger')
        .select('id, delta, balance_after, reason, created_at')
        .eq('user_id', resolvedId)
        .order('created_at', { ascending: false })
        .limit(25)
      : Promise.resolve({ data: [] }),
    supabase
      .from('user_account_bans')
      .select('*')
      .or(banFilters(resolvedId, resolvedEmail))
      .order('created_at', { ascending: false })
      .limit(50),
    resolvedId
      ? supabase.auth.admin.mfa.listFactors({ userId: resolvedId }).catch(() => ({ data: null }))
      : Promise.resolve({ data: null }),
  ]);

  const bans = bansRes.data || [];
  const purchases = purchasesRes.data || [];

  const galleries = (galleriesRes.data || []).map((g) => {
    const { view_password, photos, ...rest } = g;
    return {
      ...rest,
      photo_count: photos?.[0]?.count ?? 0,
      view_locked: !!view_password,
      access_type: 'owner',
    };
  });

  for (const grant of accessRes.data || []) {
    const gallery = grant.galleries;
    if (!gallery || galleries.some((g) => g.id === gallery.id)) continue;
    galleries.push({
      ...gallery,
      access_type: grant.access_type,
      grant_expires_at: grant.expires_at || null,
    });
  }

  const paid = purchases.filter((p) => p.status === 'paid' || p.paid_at);
  const spentCents = paid.reduce((sum, p) => sum + (p.amount_total || 0), 0);
  const refundedCents = purchases.reduce((sum, p) => sum + (p.refunded_amount_cents || 0), 0);

  return {
    identity: {
      userId: resolvedId,
      email: resolvedEmail || null,
      hasAccount: !!authUser,
    },
    auth: summarizeAuthUser(authUser),
    profile: profileRes.data || null,
    mfaFactors: (factorsRes?.data?.factors || factorsRes?.data?.totp || []).map((f) => ({
      id: f.id,
      status: f.status,
      friendly_name: f.friendly_name || null,
      factor_type: f.factor_type || 'totp',
      created_at: f.created_at || null,
    })),
    bans: bans.map((ban) => ({ ...ban, live: banIsLive(ban) })),
    galleries,
    purchases,
    refundRequests: refundsRes.data || [],
    bookings: bookingsRes.data || [],
    creditLedger: ledgerRes.data || [],
    totals: {
      orders: purchases.length,
      paidOrders: paid.length,
      spentCents,
      refundedCents,
      credits: profileRes.data?.download_credits ?? 0,
      galleries: galleries.length,
      openRefundRequests: (refundsRes.data || []).filter((r) => !['resolved', 'rejected', 'closed'].includes(r.status)).length,
    },
  };
}

/**
 * Mints a Supabase recovery link and emails it.
 *
 * The link comes back to the admin as well, deliberately: the single most
 * common help-desk call is "I never got the email", and reading the link out
 * or pasting it into a chat resolves that call immediately instead of
 * starting a second round of waiting on someone's spam folder.
 */
export async function sendPasswordReset(env, { userId = null, email = null } = {}) {
  const supabase = getSupabaseAdmin(env);
  let target = normalizeEmail(email);

  if (!target && userId) {
    const { data } = await supabase.auth.admin.getUserById(userId);
    target = normalizeEmail(data?.user?.email);
  }
  if (!target) {
    const err = new Error('This person has no email address on file to send a reset to.');
    err.status = 400;
    throw err;
  }

  const siteUrl = String(env.SITE_URL || 'https://editgenlx.com').replace(/\/$/, '');
  const { data, error } = await supabase.auth.admin.generateLink({
    type: 'recovery',
    email: target,
    options: { redirectTo: `${siteUrl}/reset-password` },
  });

  if (error) {
    const err = new Error(error.message || 'Could not generate a reset link.');
    err.status = error.status || 400;
    throw err;
  }

  const link = data?.properties?.action_link;
  if (!link) throw new Error('Supabase did not return a reset link.');

  let emailed = false;
  try {
    const replyTo = supportReplyTo(env);
    const result = await sendEmail(env, {
      to: target,
      from: noReplySender(env),
      replyTo,
      ...passwordResetEmail({ link, contact: replyTo }),
    });
    emailed = !result?.skipped;
  } catch {
    // The link is the deliverable; a mail failure must not lose it, since the
    // admin can hand it over directly.
  }

  return { email: target, link, emailed };
}

/**
 * Sets a password directly, for the client who cannot work a reset link at
 * all. Returned rather than stored, and the admin is expected to hand it over
 * and tell them to change it.
 */
export async function setUserPassword(env, userId, password) {
  const value = String(password || '');
  const policyError = passwordPolicyError(value);
  if (policyError) {
    const err = new Error(policyError);
    err.status = 400;
    throw err;
  }
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase.auth.admin.updateUserById(userId, { password: value });
  if (error) throw new Error(error.message);
  return { ok: true };
}

/** Fixes a typo'd address, and confirms it so the client isn't locked out again. */
export async function updateUserEmail(env, userId, email) {
  const next = normalizeEmail(email);
  if (!next || !next.includes('@')) {
    const err = new Error('Enter a valid email address.');
    err.status = 400;
    throw err;
  }
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase.auth.admin.updateUserById(userId, {
    email: next,
    email_confirm: true,
  });
  if (error) {
    const err = new Error(error.message);
    err.status = /already/i.test(error.message || '') ? 409 : 400;
    throw err;
  }
  return { user: summarizeAuthUser(data?.user) };
}

/** Marks an address confirmed — the fix for a signup whose email never arrived. */
export async function confirmUserEmail(env, userId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase.auth.admin.updateUserById(userId, { email_confirm: true });
  if (error) throw new Error(error.message);
  return { user: summarizeAuthUser(data?.user) };
}

/**
 * Clears enrolled two-factor devices. For the client who changed phones and
 * can no longer produce a code — without this they are locked out for good,
 * since only they could otherwise remove the factor.
 */
export async function clearMfaFactors(env, userId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase.auth.admin.mfa.listFactors({ userId });
  if (error) throw new Error(error.message);
  const factors = data?.factors || data?.totp || [];
  for (const factor of factors) {
    await supabase.auth.admin.mfa.deleteFactor({ id: factor.id, userId });
  }
  return { removed: factors.length };
}

/**
 * Adds or removes download credits and writes the reason to the ledger, so a
 * goodwill grant is as auditable as a purchased one.
 */
export async function adjustCredits(env, userId, delta, reason) {
  if (!userId) {
    const err = new Error('Credits live on an account balance, and this person does not have an account.');
    err.status = 400;
    throw err;
  }
  const amount = Number(delta);
  if (!Number.isFinite(amount) || amount === 0) {
    const err = new Error('Enter how many credits to add or remove.');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: profile, error: readError } = await supabase
    .from('profiles')
    .select('download_credits')
    .eq('id', userId)
    .maybeSingle();

  if (readError) throw new Error(readError.message);
  if (!profile) {
    const err = new Error('This person has no account, so credits cannot be granted. Credits live on an account balance.');
    err.status = 400;
    throw err;
  }

  const balanceAfter = Math.max(0, (profile.download_credits || 0) + amount);
  const { data: updated, error } = await supabase
    .from('profiles')
    .update({ download_credits: balanceAfter })
    .eq('id', userId)
    .select('download_credits')
    .single();

  if (error) throw new Error(error.message);

  await supabase.from('credit_ledger').insert({
    user_id: userId,
    delta: amount,
    balance_after: updated.download_credits,
    reason: String(reason || '').trim() || 'Admin adjustment',
  });

  return { credits: updated.download_credits };
}

/**
 * Bans a person across every handle chosen at once.
 *
 * Blocking one identifier alone rarely helps: an account ban is walked around
 * by signing up again, and an email ban by using another address from the same
 * connection. So the panel offers account, email, phone and IP as checkboxes
 * on one action, and each selected handle becomes its own row — because they
 * are lifted independently too.
 *
 * The account itself is also banned in Supabase Auth, which is what actually
 * refuses the login; the table is what the API checks on every other route.
 */
export async function banIdentity(env, adminUser, {
  userId = null,
  email = null,
  phone = null,
  ip = null,
  reason = '',
  expiresAt = null,
  scopes = [],
} = {}) {
  const supabase = getSupabaseAdmin(env);
  const chosen = new Set(scopes.length ? scopes : ['account']);
  const cleanReason = String(reason || '').trim() || 'Manual admin action';
  const cleanEmail = normalizeEmail(email);

  const rows = [];
  const base = {
    reason: cleanReason,
    created_by: adminUser?.id || null,
    expires_at: expiresAt || null,
    is_active: true,
  };

  // Each row blocks exactly one handle, and nothing else. A phone or IP row
  // must not carry `user_id`, or `is_user_banned` would treat it as an
  // account ban too — so who the row was raised against is recorded in
  // metadata instead. That keeps the blocking rule narrow while still letting
  // the help desk show, and lift, everything it did to one person.
  const subject = { source: 'admin_panel', subject_user_id: userId || null, subject_email: cleanEmail || null };

  if (chosen.has('account') && userId) {
    rows.push({ ...base, user_id: userId, metadata: { ...subject, kind: 'account' } });
  }
  if (chosen.has('email') && cleanEmail) {
    rows.push({ ...base, email: cleanEmail, metadata: { ...subject, kind: 'email' } });
  }
  if (chosen.has('phone') && phone) {
    rows.push({ ...base, phone: String(phone).trim(), metadata: { ...subject, kind: 'phone' } });
  }
  if (chosen.has('ip') && ip) {
    rows.push({ ...base, ip_address: String(ip).trim(), metadata: { ...subject, kind: 'ip' } });
  }

  if (!rows.length) {
    const err = new Error('Nothing to ban — pick at least one identifier this person actually has.');
    err.status = 400;
    throw err;
  }

  const { data, error } = await supabase.from('user_account_bans').insert(rows).select();
  if (error) throw new Error(error.message);

  if (chosen.has('account') && userId) {
    await supabase
      .from('profiles')
      .update({ account_status: 'banned', ban_reason: cleanReason, banned_at: new Date().toISOString() })
      .eq('id', userId);
    // Supabase wants a duration, not a date. Expiring bans get the remaining
    // hours; a permanent one gets a century, which is the documented idiom.
    const hours = expiresAt
      ? Math.max(1, Math.ceil((new Date(expiresAt) - Date.now()) / 3_600_000))
      : 876000;
    await supabase.auth.admin.updateUserById(userId, { ban_duration: `${hours}h` }).catch(() => {});
  }

  return { bans: data || [] };
}

/** Lifts one ban row, or every live ban on a person. */
export async function liftBans(env, { banId = null, userId = null, email = null } = {}) {
  const supabase = getSupabaseAdmin(env);
  const cleanEmail = normalizeEmail(email);
  const patch = { is_active: false, expires_at: new Date().toISOString() };

  let lifted;
  if (banId) {
    const { data, error } = await supabase.from('user_account_bans').update(patch).eq('id', banId).select();
    if (error) throw new Error(error.message);
    lifted = data || [];
  } else {
    if (!userId && !cleanEmail) {
      const err = new Error('Nothing identified to unban.');
      err.status = 400;
      throw err;
    }
    const { data, error } = await supabase
      .from('user_account_bans')
      .update(patch)
      .or(banFilters(userId, cleanEmail))
      .eq('is_active', true)
      .select();
    if (error) throw new Error(error.message);
    lifted = data || [];
  }

  // Only restore the account when the account itself is no longer under any
  // live ban — lifting an IP ban shouldn't quietly let a banned login back in.
  const accountId = userId || lifted.find((b) => b.user_id)?.user_id;
  if (accountId) {
    const { data: remaining } = await supabase
      .from('user_account_bans')
      .select('id, is_active, expires_at')
      .eq('user_id', accountId)
      .eq('is_active', true);
    if (!(remaining || []).some(banIsLive)) {
      await supabase
        .from('profiles')
        .update({ account_status: 'active', ban_reason: null, banned_at: null })
        .eq('id', accountId);
      await supabase.auth.admin.updateUserById(accountId, { ban_duration: 'none' }).catch(() => {});
    }
  }

  return { lifted: lifted.length };
}
