export const CREDIT_BUNDLES = [
  {
    key: "single-download",
    name: "Single Download",
    priceCents: 600,
    credits: 1,
    description: "One full-resolution photo, yours forever.",
    stripePriceEnv: "STRIPE_PRICE_SINGLE_DOWNLOAD",
  },
  {
    key: "starter-bundle",
    name: "Starter Bundle",
    priceCents: 2500,
    credits: 5,
    description: "Five full-resolution downloads.",
    stripePriceEnv: "STRIPE_PRICE_STARTER_BUNDLE",
  },
  {
    key: "standard-bundle",
    name: "Standard Bundle",
    priceCents: 4500,
    credits: 10,
    description: "Ten full-resolution downloads.",
    stripePriceEnv: "STRIPE_PRICE_STANDARD_BUNDLE",
    highlight: true,
  },
  {
    key: "pro-bundle",
    name: "Pro Bundle",
    priceCents: 6500,
    credits: 15,
    description: "Fifteen full-resolution downloads.",
    stripePriceEnv: "STRIPE_PRICE_PRO_BUNDLE",
  },
  {
    key: "large-bundle",
    name: "Large Bundle",
    priceCents: 12e3,
    credits: 30,
    description: "Thirty full-resolution downloads.",
    stripePriceEnv: "STRIPE_PRICE_LARGE_BUNDLE",
  },
  {
    key: "bulk-bundle",
    name: "Bulk Bundle",
    priceCents: 19500,
    credits: 60,
    description: "Sixty full-resolution downloads — best value per photo.",
    stripePriceEnv: "STRIPE_PRICE_BULK_BUNDLE",
  },
];
export const PACKAGE_CATEGORIES = [
  {
    key: "team",
    label: "Team",
    blurb: "One booking that covers the whole roster — what teams, coaches, and booster clubs book.",
  },
  {
    key: "individual",
    label: "Individual Athlete",
    blurb:
      "The whole shoot built around one player — what a family books for a season or a recruiting profile.",
  },
];
export const DEFAULT_PACKAGE_CATEGORY = "team";
// Built-in package list. The admin panel can override it (Packages page), and the
// live list replaces these in PACKAGES once /api/packages answers.
export const DEFAULT_PACKAGES = [
  {
    key: "team-starter",
    name: "Team Starter",
    category: "team",
    priceCents: 6500,
    credits: 0,
    description: "90 minutes across the full team, with 10 downloads.",
    features: [
      "90 Minutes Game Coverage",
      "10 Digital Photo Downloads",
      "Full Team Coverage",
      "Standard 5-Day Delivery",
    ],
    stripePriceEnv: "STRIPE_PRICE_TEAM_STARTER",
  },
  {
    key: "pro-package",
    name: "Pro Package",
    category: "team",
    priceCents: 9500,
    credits: 0,
    description: "Full game and full team coverage, the whole gallery, priority 3-day delivery.",
    features: [
      "Full Game Coverage",
      "Full Gallery Download",
      "Full Team Coverage",
      "Priority 3-Day Delivery",
    ],
    highlight: true,
    stripePriceEnv: "STRIPE_PRICE_PRO_PACKAGE",
  },
  {
    key: "elite-package",
    name: "Elite Package",
    category: "team",
    priceCents: 19500,
    credits: 0,
    description: "Up to three pool-play or bracket games for the full team, the whole tournament gallery.",
    features: [
      "Multi-Game Coverage Guaranteed for up to 3 Pool-Play/Bracket Games",
      "Full Tournament Gallery Download",
      "Full Team Coverage",
      "Post-Tournament Delivery, 3 Days from Last Game",
    ],
    stripePriceEnv: "STRIPE_PRICE_ELITE_PACKAGE",
  },
  {
    key: "athlete-starter",
    name: "Athlete Starter",
    category: "individual",
    priceCents: 5e3,
    credits: 0,
    description: "90 minutes focused on one athlete, with 10 downloads.",
    features: [
      "90 Minutes Game Coverage",
      "10 Digital Photo Downloads",
      "Single Athlete Focus",
      "Standard 5-Day Delivery",
    ],
    stripePriceEnv: "STRIPE_PRICE_ATHLETE_STARTER",
  },
  {
    key: "athlete-package",
    name: "Athlete Package",
    category: "individual",
    priceCents: 6500,
    credits: 0,
    description: "Full game coverage focused on one athlete, priority 3-day delivery.",
    features: [
      "Full Game Coverage",
      "Full Gallery Download",
      "Single Athlete Focus",
      "Priority 3-Day Delivery",
    ],
    highlight: true,
    stripePriceEnv: "STRIPE_PRICE_ATHLETE_PACKAGE",
  },
  {
    key: "athlete-elite",
    name: "Athlete Elite",
    category: "individual",
    priceCents: 12e3,
    credits: 0,
    description:
      "Up to three pool-play or bracket games focused on one athlete, the whole tournament gallery.",
    features: [
      "Multi-Game Coverage Guaranteed for up to 3 Pool-Play/Bracket Games",
      "Full Tournament Gallery Download",
      "Single Athlete Focus",
      "Post-Tournament Delivery, 3 Days from Last Game",
    ],
    stripePriceEnv: "STRIPE_PRICE_ATHLETE_ELITE",
  },
];
function normalizePackage(p, i) {
  const features = Array.isArray(p.features)
    ? p.features.map((f) => String(f).trim()).filter(Boolean)
    : String(p.features || "")
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean);
  return {
    key: String(p.key),
    name: String(p.name || p.key),
    category: p.category === "individual" ? "individual" : "team",
    priceCents: Math.max(0, Math.round(Number(p.priceCents ?? p.price_cents) || 0)),
    credits: Math.max(0, Math.round(Number(p.credits) || 0)),
    description: String(p.description || ""),
    features,
    highlight: !!p.highlight,
    sortOrder: Number.isFinite(Number(p.sortOrder ?? p.sort_order)) ? Number(p.sortOrder ?? p.sort_order) : i,
    active: p.active !== false,
  };
}
// The live package list. Starts as the built-in defaults and is replaced in place by
// setPackages(), so every module that imported PACKAGES sees the admin's edits.
export const PACKAGES = DEFAULT_PACKAGES.map(normalizePackage);
export function setPackages(list) {
  if (!Array.isArray(list) || !list.length) return false;
  const next = list
    .map(normalizePackage)
    .filter((p) => p.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  if (!next.length) return false;
  PACKAGES.splice(0, PACKAGES.length, ...next);
  return true;
}
export function packagesForCategory(e) {
  return PACKAGES.filter((t) => t.category === e);
}
export function categoryForPackage(e) {
  let t = String(e || "");
  return PACKAGES.find((e) => e.key === t || e.name === t)?.category || "team";
}
export function lowestPackagePriceCents() {
  return Math.min(...PACKAGES.map((e) => e.priceCents));
}
export const EXPRESS_DOWNLOAD = {
  key: "express-download",
  name: "Express download",
  priceCents: 400,
  credits: 0,
  kind: "express",
  description: "One full-resolution photo, ready straight away — no account needed.",
  stripePriceEnv: "STRIPE_PRICE_EXPRESS_DOWNLOAD",
  windowHours: 24,
  guestWindowHours: 2,
  guestDownloadsPerPhoto: 3,
};
export function expressDownloadTotalCents(e) {
  return Math.max(0, Math.floor(Number(e) || 0)) * EXPRESS_DOWNLOAD.priceCents;
}
export function downloadOptionsFor({ signedIn: e = false, photoCount: t = 1 } = {}) {
  let n = Math.max(1, Math.floor(Number(t) || 1));
  if (e)
    return {
      signedIn: true,
      windowHours: EXPRESS_DOWNLOAD.windowHours,
      downloadLimit: null,
      summary: `${EXPRESS_DOWNLOAD.windowHours} hours to download, as many times as you need`,
    };
  let r = EXPRESS_DOWNLOAD.guestDownloadsPerPhoto * n;
  return {
    signedIn: false,
    windowHours: EXPRESS_DOWNLOAD.guestWindowHours,
    downloadLimit: r,
    summary: `${EXPRESS_DOWNLOAD.guestWindowHours} hours to download, up to ${r} download${r === 1 ? "" : "s"}`,
  };
}
export function getProduct(e) {
  const key = String(e || "");
  const bundle = CREDIT_BUNDLES.find((b) => b.key === key);
  if (bundle) return { ...bundle, kind: "credits" };
  const pkg = PACKAGES.find((p) => p.key === key);
  if (pkg) return { ...pkg, kind: "package" };
  return key === EXPRESS_DOWNLOAD.key ? EXPRESS_DOWNLOAD : null;
}
export function formatPrice(e) {
  return `$${(e / 100).toFixed(e % 100 == 0 ? 0 : 2)}`;
}
export function planCreditBundles(e) {
  let t = Math.max(0, Math.floor(Number(e) || 0)),
    n = {
      items: [],
      totalCents: 0,
      totalCredits: 0,
      leftover: 0,
      photoCount: t,
    };
  if (!t) return n;
  let r = Array(t + 1).fill(1 / 0),
    i = Array(t + 1).fill(null);
  r[0] = 0;
  for (let e = 1; e <= t; e += 1)
    for (let t of CREDIT_BUNDLES) {
      let n = r[Math.max(0, e - t.credits)] + t.priceCents;
      n < r[e] && ((r[e] = n), (i[e] = t));
    }
  if (!Number.isFinite(r[t])) return n;
  let a = new Map(),
    o = 0;
  for (let e = t; e > 0;) {
    let t = i[e];
    a.set(t.key, (a.get(t.key) || 0) + 1);
    o += t.credits;
    e = Math.max(0, e - t.credits);
  }
  return {
    items: CREDIT_BUNDLES.filter((e) => a.has(e.key))
      .map((e) => ({
        bundle: e,
        quantity: a.get(e.key),
      }))
      .sort((e, t) => t.bundle.credits - e.bundle.credits),
    totalCents: r[t],
    totalCredits: o,
    leftover: o - t,
    photoCount: t,
  };
}
export function describeBundlePlan(e) {
  return e.items.map(({ bundle: e, quantity: t }) => (t > 1 ? `${t} × ${e.name}` : e.name)).join(" + ");
}
