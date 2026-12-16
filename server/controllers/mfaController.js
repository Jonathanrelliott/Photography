import { getSupabaseAdmin } from '../config/supabase.js';
import { noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { twoFactorCodeEmail } from '../lib/emailTemplates.js';

/**
 * Email as a second factor.
 *
 * Supabase Auth offers `totp`, `phone` and `webauthn` and nothing else, so
 * there is no email factor to enrol and no way to raise a session to aal2
 * with one. This module is the app's own implementation: mint a code, email
 * it, check it, and remember that a given session cleared it — see
 * 035_email_mfa.sql for the shape and the honest limits.
 */

const CODE_TTL_MINUTES = 10;
/** Wrong guesses allowed against one code before it's burned. Six digits is
 *  a million combinations; five tries makes brute force useless without
 *  punishing someone who fat-fingers a digit. */
const MAX_ATTEMPTS = 5;
/** How long a fresh code must wait before another can be requested, so the
 *  "resend" button can't be turned into a mail bomb aimed at a customer. */
const RESEND_COOLDOWN_SECONDS = 45;

function httpError(message, status, code) {
  const err = new Error(message);
  err.status = status;
  if (code) err.code = code;
  return err;
}

/** Six digits, uniformly distributed, from the platform CSPRNG. `Math.random`
 *  is predictable enough to be worth avoiding for anything that gates an
 *  account. */
function generateCode() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return String(buffer[0] % 1_000_000).padStart(6, '0');
}

async function hashCode(userId, code) {
  const data = new TextEncoder().encode(`${userId}:${code}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time compare, so a wrong code can't be narrowed down by timing. */
function hashesMatch(a, b) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

/**
 * Which session an access token belongs to.
 *
 * Supabase puts `session_id` in the JWT payload. The token's signature was
 * already verified by `supabase.auth.getUser` before anything calls this, so
 * reading the claims here is parsing, not trusting. A token without the
 * claim falls back to a hash of the token itself — stable for that token's
 * life, which is all this key has to be.
 */
export async function sessionKeyFor(accessToken) {
  try {
    const payload = JSON.parse(atob(accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload?.session_id) return payload.session_id;
  } catch {
    // Malformed or unexpected token shape — fall through to the digest.
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(accessToken));
  return `tok_${[...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
}

/** Whether this account has asked for email codes at sign-in. */
export async function isEmailMfaEnabled(env, userId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('profiles')
    .select('email_mfa_enabled')
    .eq('id', userId)
    .maybeSingle();

  // A missing column (migration 035 not run yet) must not lock anyone out of
  // the site — treat it as "not enabled", which is what it was yesterday.
  if (error) {
    if (/email_mfa_enabled/.test(error.message || '')) return false;
    throw new Error(error.message);
  }
  return !!data?.email_mfa_enabled;
}

/** Has this particular session already answered a code? */
export async function isSessionMfaCleared(env, userId, sessionKey) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('mfa_email_codes')
    .select('id')
    .eq('user_id', userId)
    .eq('session_key', sessionKey)
    .not('consumed_at', 'is', null)
    .limit(1)
    .maybeSingle();

  if (error) {
    // Same reasoning as above: if the table isn't there yet, don't wedge the
    // site shut. The gate only ever applies to accounts that opted in.
    if (/mfa_email_codes/.test(error.message || '')) return true;
    throw new Error(error.message);
  }
  return !!data;
}

/** Turn the requirement on or off for one account. */
export async function setEmailMfaEnabled(env, userId, enabled) {
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase
    .from('profiles')
    .update({ email_mfa_enabled: !!enabled })
    .eq('id', userId);
  if (error) {
    if (/email_mfa_enabled/.test(error.message || '')) {
      throw httpError(
        'Email verification needs migration 035_email_mfa.sql to be run on the database first.',
        409
      );
    }
    throw new Error(error.message);
  }
  return { emailMfaEnabled: !!enabled };
}

/**
 * Sends a code, unless this session has already cleared MFA or the account
 * hasn't asked for it.
 *
 * Returns `{ required, sent }` rather than just sending: the sign-in screen
 * calls this immediately after a password check to find out whether there's
 * a second step at all, and every other endpoint is gated behind that step,
 * so it can't ask anywhere else.
 */
export async function sendEmailMfaCode(env, user, sessionKey, { force = false } = {}) {
  if (!(await isEmailMfaEnabled(env, user.id))) return { required: false, sent: false };
  if (!force && (await isSessionMfaCleared(env, user.id, sessionKey))) {
    return { required: false, sent: false, alreadyVerified: true };
  }
  if (!user.email) {
    throw httpError('This account has no email address to send a code to.', 400);
  }

  const supabase = getSupabaseAdmin(env);
  // Best-effort tidy-up; there's no scheduler in this stack, and this is the
  // one moment we know someone is using the feature.
  supabase.rpc('purge_expired_mfa_codes').then(
    () => {},
    () => {}
  );

  const { data: recent } = await supabase
    .from('mfa_email_codes')
    .select('created_at')
    .eq('user_id', user.id)
    .eq('session_key', sessionKey)
    .is('consumed_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (recent) {
    const age = (Date.now() - new Date(recent.created_at).getTime()) / 1000;
    if (age < RESEND_COOLDOWN_SECONDS) {
      const err = httpError(
        `A code was just sent. You can ask for another in ${Math.ceil(RESEND_COOLDOWN_SECONDS - age)}s.`,
        429,
        'mfa_resend_cooldown'
      );
      err.retryAfter = Math.ceil(RESEND_COOLDOWN_SECONDS - age);
      throw err;
    }
  }

  const code = generateCode();
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60_000).toISOString();

  // Any earlier live code for this session stops working the moment a new
  // one is issued — two valid codes at once would double the guessing surface
  // and confuse anyone reading two emails.
  await supabase
    .from('mfa_email_codes')
    .delete()
    .eq('user_id', user.id)
    .eq('session_key', sessionKey)
    .is('consumed_at', null);

  const { error } = await supabase.from('mfa_email_codes').insert({
    user_id: user.id,
    session_key: sessionKey,
    code_hash: await hashCode(user.id, code),
    expires_at: expiresAt,
  });
  if (error) {
    if (/mfa_email_codes/.test(error.message || '')) {
      throw httpError('Email verification needs migration 035_email_mfa.sql to be run first.', 409);
    }
    throw new Error(error.message);
  }

  const replyTo = supportReplyTo(env);
  await sendEmail(env, {
    to: user.email,
    from: noReplySender(env),
    replyTo,
    ...twoFactorCodeEmail({ code, ttlMinutes: CODE_TTL_MINUTES, contact: replyTo }),
  });

  return { required: true, sent: true, expiresAt, resendAfterSeconds: RESEND_COOLDOWN_SECONDS };
}

/**
 * Checks a code and, on success, marks this session as having cleared MFA.
 *
 * Failures are counted on the row itself rather than in memory, so the limit
 * survives the request finishing — and, on a Worker, the isolate going away.
 */
export async function verifyEmailMfaCode(env, user, sessionKey, code) {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length !== 6) throw httpError('Enter the 6-digit code from your email.', 400);

  const supabase = getSupabaseAdmin(env);
  const { data: challenge, error } = await supabase
    .from('mfa_email_codes')
    .select('id, code_hash, attempts, expires_at, consumed_at')
    .eq('user_id', user.id)
    .eq('session_key', sessionKey)
    .is('consumed_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!challenge) throw httpError('That code has expired. Ask for a new one.', 410, 'mfa_code_expired');

  if (new Date(challenge.expires_at) < new Date()) {
    await supabase.from('mfa_email_codes').delete().eq('id', challenge.id);
    throw httpError('That code has expired. Ask for a new one.', 410, 'mfa_code_expired');
  }

  if (challenge.attempts >= MAX_ATTEMPTS) {
    await supabase.from('mfa_email_codes').delete().eq('id', challenge.id);
    throw httpError('Too many attempts. Ask for a new code.', 429, 'mfa_attempts_exhausted');
  }

  const matches = hashesMatch(challenge.code_hash, await hashCode(user.id, clean));
  if (!matches) {
    await supabase
      .from('mfa_email_codes')
      .update({ attempts: challenge.attempts + 1 })
      .eq('id', challenge.id);
    const left = MAX_ATTEMPTS - (challenge.attempts + 1);
    throw httpError(
      left > 0
        ? `That code isn't right. ${left} attempt${left === 1 ? '' : 's'} left.`
        : 'That code isn\'t right, and that was the last attempt. Ask for a new code.',
      401,
      'mfa_code_invalid'
    );
  }

  const { error: consumeError } = await supabase
    .from('mfa_email_codes')
    .update({ consumed_at: new Date().toISOString() })
    .eq('id', challenge.id);
  if (consumeError) throw new Error(consumeError.message);

  return { verified: true };
}
