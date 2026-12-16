/**
 * Resolve environment for local Node API and Cloudflare Pages Functions.
 * Prefers server secrets; falls back to VITE_* only for local migration convenience.
 */
export function resolveEnv(raw = process.env) {
  const pick = (...keys) => {
    for (const key of keys) {
      const value = raw[key];
      if (value != null && String(value).length > 0) return value;
    }
    return undefined;
  };

  // Optional per-product Stripe Price IDs (STRIPE_PRICE_STARTER_BUNDLE, …).
  // Passed straight through so src/lib/catalog.js can opt a product into a
  // real Price object instead of inline price_data.
  const stripePriceIds = Object.fromEntries(
    Object.entries(raw).filter(([key, value]) => key.startsWith('STRIPE_PRICE_') && value)
  );

  return {
    ...stripePriceIds,
    SUPABASE_URL: pick('SUPABASE_URL', 'SUPABASE_PUBLIC_URL', 'VITE_SUPABASE_URL'),
    SUPABASE_SERVICE_ROLE_KEY: pick('SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY'),
    SUPABASE_ANON_KEY: pick('SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY'),
    CLOUDFLARE_ACCOUNT_ID: pick('CLOUDFLARE_ACCOUNT_ID', 'VITE_CLOUDFLARE_ACCOUNT_ID'),
    R2_ACCESS_KEY_ID: pick('R2_ACCESS_KEY_ID', 'VITE_R2_ACCESS_KEY_ID'),
    R2_SECRET_ACCESS_KEY: pick('R2_SECRET_ACCESS_KEY', 'VITE_R2_SECRET_ACCESS_KEY'),
    R2_BUCKET_NAME: pick('R2_BUCKET_NAME', 'VITE_R2_BUCKET_NAME') || 'sports-photo-hot',
    R2_PUBLIC_BASE_URL: pick('R2_PUBLIC_BASE_URL', 'VITE_R2_PUBLIC_BASE_URL'),
    B2_REGION: pick('B2_REGION', 'VITE_B2_REGION') || 'us-west-004',
    B2_ACCESS_KEY_ID: pick('B2_ACCESS_KEY_ID', 'VITE_B2_ACCESS_KEY_ID'),
    B2_SECRET_ACCESS_KEY: pick('B2_SECRET_ACCESS_KEY', 'VITE_B2_SECRET_ACCESS_KEY'),
    B2_BUCKET_NAME: pick('B2_BUCKET_NAME', 'VITE_B2_BUCKET_NAME') || 'editgenlx',
    // Optional: custom domain / CDN in front of B2 (e.g. media.editgenlx.com).
    // Signed URLs are generated directly against this host instead of the
    // raw s3.<region>.backblazeb2.com endpoint when set.
    B2_ENDPOINT: pick('B2_ENDPOINT', 'VITE_B2_ENDPOINT'),
    ADMIN_EMAILS: pick('ADMIN_EMAILS'),
    // 'true' turns checkout on; anything else keeps it off.
    PAYMENTS_ENABLED: pick('PAYMENTS_ENABLED'),
    // 'true' closes new bookings; anything else keeps them open.
    BOOKINGS_PAUSED: pick('BOOKINGS_PAUSED'),
    STRIPE_SECRET_KEY: pick('STRIPE_SECRET_KEY'),
    // Preferred for runtime calls — narrower blast radius than the secret key.
    STRIPE_RESTRICTED_KEY: pick('STRIPE_RESTRICTED_KEY'),
    STRIPE_PUBLISHABLE_KEY: pick('STRIPE_PUBLISHABLE_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY'),
    STRIPE_WEBHOOK_SECRET: pick('STRIPE_WEBHOOK_SECRET'),
    // Stripe Tax code applied to inline-priced line items. Required because
    // Managed Payments rejects products without one.
    STRIPE_PRODUCT_TAX_CODE: pick('STRIPE_PRODUCT_TAX_CODE'),
    STRIPE_API_VERSION: pick('STRIPE_API_VERSION'),
    // 'false' disables Stripe Managed Payments per session — see .env.example.
    STRIPE_MANAGED_PAYMENTS: pick('STRIPE_MANAGED_PAYMENTS'),
    RESEND_API_KEY: pick('RESEND_API_KEY'),
    EMAIL_FROM: pick('EMAIL_FROM'),
    // Sender for automated receipts and download links. Kept separate from
    // EMAIL_FROM so staffed mail (booking replies) and machine mail can use
    // different addresses.
    EMAIL_FROM_NOREPLY: pick('EMAIL_FROM_NOREPLY'),
    EMAIL_REPLY_TO: pick('EMAIL_REPLY_TO'),
    SITE_URL: pick('SITE_URL', 'VITE_SITE_URL') || 'https://editgenlx.com',
  };
}

export function requireEnv(env, keys) {
  const missing = keys.filter((key) => !env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
