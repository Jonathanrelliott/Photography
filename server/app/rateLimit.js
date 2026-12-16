/**
 * Best-effort, per-isolate rate limiting. Cloudflare Pages Functions run
 * many concurrent, short-lived isolates with no memory shared between them,
 * so this does not stop a distributed attacker — it only slows a single
 * source hammering one warm isolate. It's a zero-infrastructure speed bump
 * on top of the real fix: a Cloudflare dashboard Rate Limiting rule, or a
 * durable counter (KV / a Supabase table) if this ever needs to be airtight.
 */
const buckets = new Map();

function hit(key, max, windowMs) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > max;
}

/** Hono middleware: 429s once `keyFn(c)` has been seen more than `max` times in `windowMs`. */
export function rateLimit({ max, windowMs, keyFn }) {
  return async (c, next) => {
    if (hit(keyFn(c), max, windowMs)) {
      return c.json({ error: 'Too many attempts. Please wait a moment and try again.' }, 429);
    }
    return next();
  };
}
