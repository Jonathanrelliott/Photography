/**
 * Pricing rules for a gallery running the early-bird / launch-window
 * schedule (see supabase/migrations/028_gallery_early_bird_pricing.sql).
 *
 * This module is pure and shared by client and server, same as catalog.js —
 * safe to import from a React component to *show* a price. It is not safe
 * to trust for what to *charge*: the server always recomputes this itself
 * from its own DB read of `gallery_settings` and its own lookup of whether
 * the buyer's email is in `pre_registrations`, inside stripeController.js's
 * `startCheckout`. A client can say anything it wants about which tier it
 * thinks it qualifies for; only the server's recomputation decides the
 * amount actually charged.
 *
 * (This project is plain JavaScript, not TypeScript — the JSDoc typedefs
 * below are the equivalent your editor/tsserver will pick up for autocomplete
 * and the closest match to "TypeScript interfaces" this codebase has.)
 */

/**
 * @typedef {Object} GallerySettings
 * @property {string} gallery_id
 * @property {string} launch_date            ISO timestamp
 * @property {number} standard_price_window_days
 * @property {number} individual_photo_cents
 * @property {number} early_bird_price_cents
 * @property {number} standard_price_cents
 */

/**
 * @typedef {Object} PreRegistration
 * @property {string} id
 * @property {string} gallery_id
 * @property {string} email
 * @property {string} created_at             ISO timestamp
 */

/**
 * @typedef {Object} FullGalleryPriceResult
 * @property {number} priceCents
 * @property {'early_bird' | 'standard' | 'post_promo'} tier
 */

/**
 * Resolves what the "full gallery" purchase should cost right now.
 *
 * - Pre-registered *and buying before launch*: early-bird price. The
 *   discount is for buying ahead of time, not just for having signed up —
 *   registering only reserves the right to that price, it doesn't extend
 *   the window it's good for. Once `launch_date` arrives, a pre-registered
 *   buyer moves to the same standard-window pricing as everyone else.
 * - Anyone, during `standard_price_window_days` days starting at
 *   `launch_date`: standard price. Before launch there's nothing to sell
 *   yet; after the window it's gone, pre-registered or not.
 *
 * @param {Object} params
 * @param {GallerySettings} params.settings
 * @param {boolean} params.isPreRegistered
 * @param {Date} [params.now]
 * @returns {FullGalleryPriceResult | null} null means "not available right now"
 */
export function resolveFullGalleryPriceCents({ settings, isPreRegistered, now = new Date() }) {
  // No launch date means no promotion actually configured — a gallery can
  // have a gallery_settings row purely to hold a card image (see
  // 031_gallery_settings_optional_launch_date.sql) without running one.
  if (!settings || !settings.launch_date) return null;

  const launch = new Date(settings.launch_date);

  if (isPreRegistered && now < launch) {
    return { priceCents: settings.early_bird_price_cents, tier: 'early_bird' };
  }

  const windowMs = settings.standard_price_window_days * 24 * 60 * 60 * 1000;
  const windowEnd = new Date(launch.getTime() + windowMs);

  if (now >= launch && now <= windowEnd) {
    return { priceCents: settings.standard_price_cents, tier: 'standard' };
  }

  // After the window: the everyday price, when one is set. Without it the
  // full-gallery offer used to vanish at the cliff edge, leaving a late
  // arrival who wanted everything with no way to buy it — see
  // 034_gallery_post_promo_price.sql.
  if (now > windowEnd && settings.post_promo_price_cents != null) {
    return { priceCents: settings.post_promo_price_cents, tier: 'post_promo' };
  }

  return null;
}

/**
 * @typedef {Object} PromotionWindow
 * @property {'off' | 'unscheduled' | 'pre_launch' | 'standard_window' | 'closed'} phase
 * @property {Date | null} launch
 * @property {Date | null} windowEnd
 * @property {number | null} daysUntilLaunch   whole days, rounded up; null unless pre_launch
 * @property {number | null} daysLeftInWindow  whole days, rounded up; null unless standard_window
 */

/**
 * Where a gallery is in its promotion schedule right now, as something a UI
 * can say out loud.
 *
 * `resolveFullGalleryPriceCents` answers "what does this cost", which
 * collapses every reason a price isn't available into the same `null` — fine
 * for charging, useless for explaining. An admin looking at the dashboard
 * needs to tell "the promotion hasn't started" apart from "the window closed
 * three days ago", and a visitor on the pre-registration page wants to know
 * how long they have. Both read that from here.
 *
 * @param {GallerySettings & { enabled?: boolean }} settings
 * @param {Date} [now]
 * @returns {PromotionWindow}
 */
export function describePromotionWindow(settings, now = new Date()) {
  const empty = { launch: null, windowEnd: null, daysUntilLaunch: null, daysLeftInWindow: null };
  if (!settings) return { phase: 'unscheduled', ...empty };
  if (settings.enabled === false) return { phase: 'off', ...empty };
  if (!settings.launch_date) return { phase: 'unscheduled', ...empty };

  const launch = new Date(settings.launch_date);
  const windowEnd = new Date(
    launch.getTime() + settings.standard_price_window_days * 24 * 60 * 60 * 1000
  );
  const inDays = (to) => Math.max(0, Math.ceil((to.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)));

  if (now < launch) {
    return { phase: 'pre_launch', launch, windowEnd, daysUntilLaunch: inDays(launch), daysLeftInWindow: null };
  }
  if (now <= windowEnd) {
    return { phase: 'standard_window', launch, windowEnd, daysUntilLaunch: null, daysLeftInWindow: inDays(windowEnd) };
  }
  return { phase: 'closed', launch, windowEnd, daysUntilLaunch: null, daysLeftInWindow: null };
}

/**
 * The individual-photo price for a gallery on this pricing schedule.
 * @param {GallerySettings} settings
 * @returns {number}
 */
export function individualPhotoPriceCents(settings) {
  return settings.individual_photo_cents;
}

/**
 * Cart total for a mix of single-photo purchases and (at most) one
 * full-gallery purchase, under this gallery's pricing schedule. This is the
 * "cart calculation logic" for display purposes — the number a UI shows the
 * buyer before checkout. The actual charge is still decided server-side by
 * the same rules, independently, inside startCheckout.
 *
 * @param {Object} params
 * @param {GallerySettings} params.settings
 * @param {boolean} params.buyFullGallery   true if the cart is "the whole gallery" rather than loose photos
 * @param {number} params.photoCount        ignored when buyFullGallery is true
 * @param {boolean} params.isPreRegistered
 * @param {Date} [params.now]
 * @returns {{ totalCents: number, tier: 'early_bird' | 'standard' | 'per_photo', available: boolean }}
 */
export function calculateCartTotal({ settings, buyFullGallery, photoCount, isPreRegistered, now = new Date() }) {
  if (buyFullGallery) {
    const resolved = resolveFullGalleryPriceCents({ settings, isPreRegistered, now });
    if (!resolved) return { totalCents: 0, tier: 'standard', available: false };
    return { totalCents: resolved.priceCents, tier: resolved.tier, available: true };
  }

  const count = Math.max(0, Number(photoCount) || 0);
  return {
    totalCents: count * individualPhotoPriceCents(settings),
    tier: 'per_photo',
    available: true,
  };
}
