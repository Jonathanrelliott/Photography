/**
 * Minimal Stripe client built on plain `fetch` + Web Crypto, so the exact
 * same code runs on the local Node API and inside Cloudflare Pages Functions
 * (the official `stripe` npm package pulls in Node-only crypto/http and is a
 * poor fit for the Workers runtime).
 *
 * Only the three things this app needs are implemented: creating a Checkout
 * session, reading one back, and verifying webhook signatures.
 */

const STRIPE_API_BASE = 'https://api.stripe.com/v1';

/**
 * Pinned so a Stripe-side default bump can't change response shapes under us.
 * Must stay at or above 2025-03-31.basil: Managed Payments (on by default for
 * this account) is rejected on older versions. Override with STRIPE_API_VERSION
 * to test a newer release without a code change.
 */
const STRIPE_API_VERSION = '2025-03-31.basil';

/** Stripe's API is form-encoded with bracketed paths for nested values. */
function flattenParams(value, prefix, out) {
  if (value === undefined || value === null) return out;

  if (Array.isArray(value)) {
    value.forEach((item, index) => flattenParams(item, `${prefix}[${index}]`, out));
    return out;
  }

  if (typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      flattenParams(item, prefix ? `${prefix}[${key}]` : key, out);
    }
    return out;
  }

  out.append(prefix, String(value));
  return out;
}

export function encodeStripeForm(params) {
  return flattenParams(params, '', new URLSearchParams()).toString();
}

/**
 * Never name the missing variable in the response — that reaches real
 * customers' browsers. The specific cause goes to the server log instead.
 */
/**
 * Runtime calls prefer the restricted key: it carries only the one-time
 * payment permissions this app actually needs, so a leak of the deployed
 * secret can't touch anything else on the account. The full secret key is the
 * fallback for setups that haven't provisioned one.
 */
function apiKey(env) {
  return env.STRIPE_RESTRICTED_KEY || env.STRIPE_SECRET_KEY;
}

export function stripeConfigured(env) {
  return !!apiKey(env);
}

function configError() {
  console.error('[stripe] No STRIPE_RESTRICTED_KEY or STRIPE_SECRET_KEY set — checkout cannot start');
  const err = new Error('Card payments are temporarily unavailable. Please try again shortly or get in touch.');
  err.status = 503;
  err.code = 'payments_unavailable';
  return err;
}

async function stripeRequest(env, path, { method = 'POST', body, idempotencyKey } = {}) {
  const key = apiKey(env);
  if (!key) throw configError();

  const response = await fetch(`${STRIPE_API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Stripe-Version': env.STRIPE_API_VERSION || STRIPE_API_VERSION,
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    ...(body ? { body: encodeStripeForm(body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(payload?.error?.message || `Stripe request failed (${response.status})`);
    err.status = response.status >= 500 ? 502 : 400;
    err.stripeCode = payload?.error?.code;
    throw err;
  }
  return payload;
}

export function createCheckoutSession(env, params, { idempotencyKey } = {}) {
  return stripeRequest(env, '/checkout/sessions', { body: params, idempotencyKey });
}

export function retrieveCheckoutSession(env, sessionId) {
  return stripeRequest(env, `/checkout/sessions/${encodeURIComponent(sessionId)}`, { method: 'GET' });
}

/**
 * PaymentIntent — the primitive behind the fully custom payment form. Unlike
 * a Checkout Session it renders nothing of its own: the client mounts Stripe
 * Elements against its client_secret, which is what lets the form be themed
 * to match the site instead of wearing Stripe's own styling.
 */
export function createPaymentIntent(env, params, { idempotencyKey } = {}) {
  return stripeRequest(env, '/payment_intents', { body: params, idempotencyKey });
}

export function retrievePaymentIntent(env, paymentIntentId) {
  return stripeRequest(env, `/payment_intents/${encodeURIComponent(paymentIntentId)}`, { method: 'GET' });
}

/**
 * Changes an intent that hasn't been paid yet — used to re-price an order when
 * a discount code is applied mid-checkout, so the buyer keeps the same form
 * instead of it being torn down and rebuilt. Stripe only permits this while the
 * intent is still awaiting a payment method.
 */
export function updatePaymentIntent(env, paymentIntentId, params) {
  return stripeRequest(env, `/payment_intents/${encodeURIComponent(paymentIntentId)}`, { body: params });
}

export function cancelPaymentIntent(env, paymentIntentId) {
  return stripeRequest(env, `/payment_intents/${encodeURIComponent(paymentIntentId)}/cancel`, {});
}

/**
 * Reverses money to the original payment method. `amount` (cents) is optional
 * — omitting it refunds the full remaining charge. The idempotency key matters
 * more here than anywhere else in this file: a retried request without one
 * pays the customer twice.
 */
export function createRefund(env, params, { idempotencyKey } = {}) {
  return stripeRequest(env, '/refunds', { body: params, idempotencyKey });
}

export function retrieveRefund(env, refundId) {
  return stripeRequest(env, `/refunds/${encodeURIComponent(refundId)}`, { method: 'GET' });
}

const THIN_EVENT_PATHS = {
  'payment_intent.succeeded': '/payment_intents/',
  'charge.refunded': '/charges/',
  'charge.dispute.created': '/disputes/',
};

/**
 * Newer Stripe webhooks can send "thin" events: `v1.payment_intent.succeeded` with
 * only the object's id. Look the object up so the rest of the code sees the same
 * shape as a classic ("snapshot") event. Classic events pass through untouched.
 */
export async function expandThinEvent(env, event) {
  if (event?.object !== 'v2.core.event') return event;
  const type = String(event.type || '').replace(/^v1\./, '');
  const path = THIN_EVENT_PATHS[type];
  if (!path) return { ...event, type };
  const id = event.related_object?.id;
  if (!id) throw Object.assign(new Error('Stripe event has no related object'), { status: 400 });
  const object = await stripeRequest(env, `${path}${encodeURIComponent(id)}`, { method: 'GET' });
  return { ...event, type, data: { object } };
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSha256Hex(secret, message) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(message)));
}

/** Length-independent constant-time compare (both inputs are hex digests). */
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Verify a `Stripe-Signature` header against the RAW request body and return
 * the parsed event. The body must be the exact bytes Stripe sent — re-encoded
 * JSON will not match the signature.
 */
export async function constructStripeEvent(env, rawBody, signatureHeader, { toleranceSeconds = 300 } = {}) {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    const err = new Error('STRIPE_WEBHOOK_SECRET is not configured');
    err.status = 503;
    throw err;
  }
  if (!signatureHeader) {
    const err = new Error('Missing Stripe-Signature header');
    err.status = 400;
    throw err;
  }

  const parts = String(signatureHeader)
    .split(',')
    .map((part) => part.split('='))
    .reduce((acc, [key, value]) => {
      if (!key) return acc;
      if (key === 'v1') acc.v1.push(value);
      else acc[key] = value;
      return acc;
    }, { v1: [] });

  const timestamp = Number(parts.t);
  if (!timestamp || !parts.v1.length) {
    const err = new Error('Malformed Stripe-Signature header');
    err.status = 400;
    throw err;
  }

  // Replay window: an attacker who captures a valid delivery can't resend it
  // hours later against a still-valid signature.
  const age = Math.abs(Math.floor(Date.now() / 1000) - timestamp);
  if (toleranceSeconds && age > toleranceSeconds) {
    const err = new Error('Stripe webhook timestamp outside of tolerance');
    err.status = 400;
    throw err;
  }

  const expected = await hmacSha256Hex(env.STRIPE_WEBHOOK_SECRET, `${timestamp}.${rawBody}`);
  if (!parts.v1.some((candidate) => timingSafeEqual(expected, candidate || ''))) {
    const err = new Error('Stripe webhook signature verification failed');
    err.status = 400;
    throw err;
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    const err = new Error('Stripe webhook body was not valid JSON');
    err.status = 400;
    throw err;
  }
}
