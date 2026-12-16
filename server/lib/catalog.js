/**
 * Purchasable catalog — the single source of truth for prices, shared by the
 * storefront UI, the booking form and the checkout API. `src/lib/packages.js`
 * derives its display list from here, so the site copy and what Stripe
 * actually charges can't drift apart.
 *
 * Checkout uses inline `price_data` by default so nothing breaks if a Price ID
 * is rotated in the Stripe dashboard; set the matching `stripePriceEnv`
 * variable (e.g. STRIPE_PRICE_STARTER_BUNDLE=price_123) to bill against a real
 * Price object instead — useful once tax rates or coupons are attached to it.
 *
 * `credits` is how many full-resolution downloads a bundle is worth. Adjust
 * here and both the storefront copy and the fulfilment math follow.
 */

export const CREDIT_BUNDLES = [
  {
    key: 'single-download',
    name: 'Single Download',
    priceCents: 600,
    credits: 1,
    description: 'One full-resolution photo, yours forever.',
    stripePriceEnv: 'STRIPE_PRICE_SINGLE_DOWNLOAD',
  },
  {
    key: 'starter-bundle',
    name: 'Starter Bundle',
    priceCents: 2500,
    credits: 5,
    description: 'Five full-resolution downloads.',
    stripePriceEnv: 'STRIPE_PRICE_STARTER_BUNDLE',
  },
  {
    key: 'standard-bundle',
    name: 'Standard Bundle',
    priceCents: 4500,
    credits: 10,
    description: 'Ten full-resolution downloads.',
    stripePriceEnv: 'STRIPE_PRICE_STANDARD_BUNDLE',
    highlight: true,
  },
  {
    key: 'pro-bundle',
    name: 'Pro Bundle',
    priceCents: 6500,
    credits: 15,
    description: 'Fifteen full-resolution downloads.',
    stripePriceEnv: 'STRIPE_PRICE_PRO_BUNDLE',
  },
  {
    key: 'large-bundle',
    name: 'Large Bundle',
    priceCents: 12000,
    credits: 30,
    description: 'Thirty full-resolution downloads.',
    stripePriceEnv: 'STRIPE_PRICE_LARGE_BUNDLE',
  },
  {
    key: 'bulk-bundle',
    name: 'Bulk Bundle',
    priceCents: 19500,
    credits: 60,
    description: 'Sixty full-resolution downloads — best value per photo.',
    stripePriceEnv: 'STRIPE_PRICE_BULK_BUNDLE',
  },
];

/**
 * The two sides of the pricing page.
 *
 * A family booking one kid and a coach booking a roster are shopping for
 * different things, and showing both sets at once made six cards that all
 * looked alike. The pricing section and the booking form both render one
 * category at a time behind a toggle, so the three cards on screen are always
 * directly comparable.
 *
 * `team` is first because it is the default tab.
 */
export const PACKAGE_CATEGORIES = [
  {
    key: 'team',
    label: 'Team',
    blurb: 'One booking that covers the whole roster — what teams, coaches, and booster clubs book.',
  },
  {
    key: 'individual',
    label: 'Individual Athlete',
    blurb: 'The whole shoot built around one player — what a family books for a season or a recruiting profile.',
  },
];

export const DEFAULT_PACKAGE_CATEGORY = 'team';

/**
 * Shoot packages — booked rather than bought outright, so the pricing cards
 * link to the booking form. They live here anyway so the advertised price and
 * the Stripe amount are the same number.
 *
 * Three per `category`, listed cheapest first, and exactly one `highlight` per
 * category (the toggle only ever shows one category, so a single sitewide
 * highlight would leave the other tab with no recommended card).
 *
 * `priceTodo` marks a price that has not been signed off yet. The build prints
 * a warning listing every package still carrying it — see
 * scripts/seo-build.js — because a placeholder price on a live pricing page is
 * the one kind of stale copy that costs real money. Delete the flag from a
 * package once its price is final.
 *
 * The three original keys — athlete-package, pro-package, elite-package — must
 * not be renamed: they are stored on existing bookings and referenced by the
 * STRIPE_PRICE_* environment variables.
 */
export const SESSION_PACKAGES = [
  // ---- Team ----
  {
    key: 'team-starter',
    name: 'Team Starter',
    category: 'team',
    priceCents: 6500,
    credits: 0,
    description: '90 minutes across the full team, with 10 downloads.',
    features: [
      '90 Minutes Game Coverage',
      '10 Digital Photo Downloads',
      'Full Team Coverage',
      'Standard 5-Day Delivery',
    ],
    stripePriceEnv: 'STRIPE_PRICE_TEAM_STARTER',
  },
  {
    key: 'pro-package',
    name: 'Pro Package',
    category: 'team',
    priceCents: 9500,
    credits: 0,
    description: 'Full game and full team coverage, the whole gallery, priority 3-day delivery.',
    features: [
      'Full Game Coverage',
      'Full Gallery Download',
      'Full Team Coverage',
      'Priority 3-Day Delivery',
    ],
     highlight: true,
    stripePriceEnv: 'STRIPE_PRICE_PRO_PACKAGE',
  },
  {
    key: 'elite-package',
    name: 'Elite Package',
    category: 'team',
    priceCents: 19500,
    credits: 0,
    description: 'Up to three pool-play or bracket games for the full team, the whole tournament gallery.',
    features: [
      'Multi-Game Coverage Guaranteed for up to 3 Pool-Play/Bracket Games',
      'Full Tournament Gallery Download',
      'Full Team Coverage',
      'Post-Tournament Delivery, 3 Days from Last Game',
    ],
    stripePriceEnv: 'STRIPE_PRICE_ELITE_PACKAGE',
  },

  // ---- Individual athlete ----
  {
    key: 'athlete-starter',
    name: 'Athlete Starter',
    category: 'individual',
    priceCents: 5000,
    credits: 0,
    description: '90 minutes focused on one athlete, with 10 downloads.',
    features: [
      '90 Minutes Game Coverage',
      '10 Digital Photo Downloads',
      'Single Athlete Focus',
      'Standard 5-Day Delivery',
    ],
    stripePriceEnv: 'STRIPE_PRICE_ATHLETE_STARTER',
  },
  {
    key: 'athlete-package',
    name: 'Athlete Package',
    category: 'individual',
    priceCents: 6500,
    credits: 0,
    description: 'Full game coverage focused on one athlete, priority 3-day delivery.',
    features: [
      'Full Game Coverage',
      'Full Gallery Download',
      'Single Athlete Focus',
      'Priority 3-Day Delivery',
    ],
    highlight: true,
    stripePriceEnv: 'STRIPE_PRICE_ATHLETE_PACKAGE',
  },
  {
    key: 'athlete-elite',
    name: 'Athlete Elite',
    category: 'individual',
    priceCents: 12000,
    credits: 0,
    description: 'Up to three pool-play or bracket games focused on one athlete, the whole tournament gallery.',
    features: [
      'Multi-Game Coverage Guaranteed for up to 3 Pool-Play/Bracket Games',
      'Full Tournament Gallery Download',
      'Single Athlete Focus',
      'Post-Tournament Delivery, 3 Days from Last Game',
    ],
    stripePriceEnv: 'STRIPE_PRICE_ATHLETE_ELITE',
  },
];

/** The three packages in one category, cheapest first. */
export function packagesInCategory(categoryKey) {
  return SESSION_PACKAGES.filter((pkg) => pkg.category === categoryKey);
}

/** Which tab a deep link like /booking?package=Elite%20Package should open on. */
export function categoryOfPackage(keyOrName) {
  const needle = String(keyOrName || '');
  const match = SESSION_PACKAGES.find((pkg) => pkg.key === needle || pkg.name === needle);
  return match?.category || DEFAULT_PACKAGE_CATEGORY;
}

/** Cheapest session package overall — the "from $N" figure in site copy. */
export function startingPriceCents() {
  return Math.min(...SESSION_PACKAGES.map((pkg) => pkg.priceCents));
}

/** Packages whose price is still a placeholder. Empty once everything is signed off. */
export function packagesNeedingPrices() {
  return SESSION_PACKAGES.filter((pkg) => pkg.priceTodo);
}

/**
 * Every price this catalog can legitimately advertise, as "$60"-style strings.
 *
 * Used by the build to catch a hand-written price in index.html or llms.txt
 * that no longer matches the catalog. The header comment above is not idle:
 * the advertised packages and the Stripe amounts had already drifted apart
 * once, and nothing was watching.
 */
export function advertisedPrices() {
  return new Set(
    [...CREDIT_BUNDLES, ...SESSION_PACKAGES, EXPRESS_DOWNLOAD].map((item) => formatPrice(item.priceCents))
  );
}

/**
 * Express download — a flat per-photo price with a 24-hour window instead of
 * permanent access. Deliberately priced above the two largest bundles
 * ($4.00 vs Large at $4.00 and Bulk at $3.25) so buying in volume still
 * favours a bundle; express is for the buyer who wants one or two shots now
 * and doesn't want an account or a credit balance to think about.
 */
export const EXPRESS_DOWNLOAD = {
  key: 'express-download',
  name: 'Express download',
  priceCents: 400,
  credits: 0,
  kind: 'express',
  description: 'One full-resolution photo, ready straight away — no account needed.',
  stripePriceEnv: 'STRIPE_PRICE_EXPRESS_DOWNLOAD',

  // Same price either way; what differs is how long the link stays useful.
  windowHours: 24,
  guestWindowHours: 2,
  // Per photo, not per order — a guest who buys five photos must be able to
  // fetch all five, so a flat cap would strand the ones past the limit and
  // turn a normal purchase into a refund claim under Refund Policy §2.2.
  guestDownloadsPerPhoto: 3,
};

/** What an express order of `photoCount` photos costs. Identical for everyone. */
export function expressPrice(photoCount) {
  const count = Math.max(0, Math.floor(Number(photoCount) || 0));
  return count * EXPRESS_DOWNLOAD.priceCents;
}

/**
 * The terms an express order carries, which depend only on whether the buyer
 * had an account when they paid.
 *
 * A signed-in order is recoverable — it sits in their purchase history and we
 * can always re-issue it — so it can afford a long window. A guest order has
 * no owner but whoever holds the link, so it gets a short window and a finite
 * budget: enough to comfortably save what they bought and retry a failure,
 * not enough to be worth passing around.
 */
export function expressTerms({ signedIn = false, photoCount = 1 } = {}) {
  const count = Math.max(1, Math.floor(Number(photoCount) || 1));

  if (signedIn) {
    return {
      signedIn: true,
      windowHours: EXPRESS_DOWNLOAD.windowHours,
      downloadLimit: null,
      summary: `${EXPRESS_DOWNLOAD.windowHours} hours to download, as many times as you need`,
    };
  }

  const downloadLimit = EXPRESS_DOWNLOAD.guestDownloadsPerPhoto * count;
  return {
    signedIn: false,
    windowHours: EXPRESS_DOWNLOAD.guestWindowHours,
    downloadLimit,
    summary: `${EXPRESS_DOWNLOAD.guestWindowHours} hours to download, up to ${downloadLimit} download${downloadLimit === 1 ? '' : 's'}`,
  };
}

const BY_KEY = new Map([
  ...CREDIT_BUNDLES.map((item) => [item.key, { ...item, kind: 'credits' }]),
  ...SESSION_PACKAGES.map((item) => [item.key, { ...item, kind: 'package' }]),
  [EXPRESS_DOWNLOAD.key, EXPRESS_DOWNLOAD],
]);

export function findProduct(key) {
  return BY_KEY.get(String(key || '')) || null;
}

export function formatPrice(cents) {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

/**
 * Cheapest combination of bundles that covers `photoCount` downloads.
 *
 * Exact-fit isn't always the best deal — 14 photos cost less as one 15-credit
 * Pro Bundle ($65) than as a Standard plus four singles ($69) — so this is a
 * small DP over "minimum cost to cover at least N", allowing a bigger bundle
 * to overshoot when that's cheaper. Any spare credits stay with the buyer:
 * on their account balance if signed in, on the purchase itself if a guest.
 */
export function planBundles(photoCount) {
  const target = Math.max(0, Math.floor(Number(photoCount) || 0));
  const empty = { items: [], totalCents: 0, totalCredits: 0, leftover: 0, photoCount: target };
  if (!target) return empty;

  // cost[i] = cheapest way to cover at least i downloads. A bundle larger
  // than what's left collapses to index 0, which is what makes overshoot free
  // to consider.
  const cost = new Array(target + 1).fill(Infinity);
  const pick = new Array(target + 1).fill(null);
  cost[0] = 0;

  for (let i = 1; i <= target; i += 1) {
    for (const bundle of CREDIT_BUNDLES) {
      const rest = Math.max(0, i - bundle.credits);
      const candidate = cost[rest] + bundle.priceCents;
      if (candidate < cost[i]) {
        cost[i] = candidate;
        pick[i] = bundle;
      }
    }
  }

  if (!Number.isFinite(cost[target])) return empty;

  const counts = new Map();
  let totalCredits = 0;
  for (let i = target; i > 0;) {
    const bundle = pick[i];
    counts.set(bundle.key, (counts.get(bundle.key) || 0) + 1);
    totalCredits += bundle.credits;
    i = Math.max(0, i - bundle.credits);
  }

  const items = CREDIT_BUNDLES
    .filter((bundle) => counts.has(bundle.key))
    .map((bundle) => ({ bundle, quantity: counts.get(bundle.key) }))
    .sort((a, b) => b.bundle.credits - a.bundle.credits);

  return {
    items,
    totalCents: cost[target],
    totalCredits,
    leftover: totalCredits - target,
    photoCount: target,
  };
}

/** "Standard Bundle + 2 × Single Download" — the plan in one line. */
export function describePlan(plan) {
  return plan.items
    .map(({ bundle, quantity }) => (quantity > 1 ? `${quantity} × ${bundle.name}` : bundle.name))
    .join(' + ');
}
