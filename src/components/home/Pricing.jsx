import { useState } from "react";
import { Link } from "react-router-dom";
import { usePackages } from "../../lib/usePackages.js";
import { DEFAULT_PACKAGE_CATEGORY, PACKAGES, PACKAGE_CATEGORIES, formatPrice } from "../../lib/pricing.js";
function toCard(e) {
  return {
    key: e.key,
    name: e.name,
    category: e.category,
    price: formatPrice(e.priceCents),
    features: e.features,
    highlight: !!e.highlight,
  };
}
// Cards are rebuilt from the live PACKAGES list each call, so admin edits show up.
export function pricingCards() {
  return PACKAGES.map(toCard);
}
export function pricingCardsFor(e) {
  const cards = pricingCards();
  const inCategory = cards.filter((t) => t.category === e);
  return inCategory.length ? inCategory : cards.filter((t) => t.category === "team");
}
export function PackageCategoryToggle(e) {
  let { value: n, onChange: r, idPrefix: i } = e,
    a = i === undefined ? "pkg" : i,
    o = PACKAGE_CATEGORIES.find((e) => e.key === n) || PACKAGE_CATEGORIES[0];
  let s = o,
    c = PACKAGE_CATEGORIES.map((e) => {
      let t = e.key === s.key;
      return (
        <button
          key={e.key}
          type="button"
          role="tab"
          id={`${a}-tab-${e.key}`}
          aria-selected={t}
          aria-controls={`${a}-panel-${e.key}`}
          onClick={() => r(e.key)}
          className={`min-h-11 pointer-fine:min-h-0 px-5 sm:px-6 py-2 rounded-lg text-sm font-bold tracking-wide transition-colors cursor-pointer ${t ? "bg-[#6cc255] text-slate-950 shadow-[0_0_18px_rgba(108,194,85,0.35)]" : "text-slate-400 hover:text-[#6cc255]"}`}
        >
          {e.label}
        </button>
      );
    });
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="tablist"
        aria-label="Package type"
        className="inline-flex p-1 bg-slate-900/60 border border-slate-800 rounded-xl"
      >
        {c}
      </div>
      <p className="text-sm text-slate-400 text-center max-w-md">{s.blurb}</p>
    </div>
  );
}
export function Pricing() {
  usePackages();
  let [t, n] = useState(DEFAULT_PACKAGE_CATEGORY),
    r,
    i,
    a,
    o,
    s,
    c,
    l,
    u,
    d,
    f;
  {
    let p = pricingCardsFor(t);
    l = "pricing";
    u = "scroll-mt-32 w-full px-4 sm:px-8 py-12 sm:py-16";
    d = (
      <div className="max-w-4xl mx-auto text-center mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-semibold text-[#6cc255] mb-1 sm:mb-2 tracking-wide">
          Pricing
        </h2>
        <p className="text-sm sm:text-base text-slate-400">
          Simple, straightforward packages for your sessions.
        </p>
      </div>
    );
    f = (
      <div className="mb-8 sm:mb-10">
        <PackageCategoryToggle value={t} onChange={n} idPrefix="pricing" />
      </div>
    );
    r = t;
    i = `pricing-panel-${t}`;
    a = "tabpanel";
    o = `pricing-tab-${t}`;
    s = "max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-4 lg:gap-6 items-stretch";
    c = p.map(renderPricingCard);
  }
  return (
    <section id={l} className={u}>
      {d}
      {f}
      <div key={r} id={i} role={a} aria-labelledby={o} className={s}>
        {c}
      </div>
    </section>
  );
}
function renderPricingCard(e) {
  return (
    <div
      key={e.key}
      className={`relative flex flex-col justify-between p-4 sm:p-5 lg:p-6 rounded-xl sm:rounded-2xl border transition-all duration-300 hover:scale-[1.02] ${e.highlight ? "border-[#6cc255] bg-gradient-to-b from-slate-900/90 to-slate-900/40 shadow-[0_0_30px_rgba(108,194,85,0.15)] md:-translate-y-2" : "border-slate-800/80 bg-slate-900/30 shadow-lg"}`}
    >
      {e.highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#6cc255] text-slate-950 px-3 py-0.5 sm:py-1 rounded-full text-xs font-bold tracking-wider uppercase shadow-md">
          Most Popular
        </div>
      )}
      <div>
        <div className="flex items-center justify-between md:block mb-3 md:mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-white md:mb-1">{e.name}</h3>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#6cc255] tracking-tight">{e.price}</div>
        </div>
        <div className="w-full h-px bg-slate-800/80 mb-3 sm:mb-5" />
        <ul className="space-y-2.5 sm:space-y-3 mb-6 sm:mb-8 text-sm sm:text-base">
          {e.features.map(renderFeature)}
        </ul>
      </div>
      <Link
        to={`/booking?package=${encodeURIComponent(e.name)}`}
        className={`flex items-center justify-center w-full min-h-12 py-3 text-sm sm:text-base rounded-xl font-bold tracking-wide transition-all duration-300 active:scale-95 ${e.highlight ? "bg-[#6cc255] text-slate-950 shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] hover:shadow-[0_0_25px_rgba(108,194,85,0.6)]" : "bg-slate-900/60 border border-[#6cc255]/60 text-[#6cc255] hover:bg-[#6cc255] hover:text-slate-950 hover:border-[#6cc255]"}`}
      >
        Book Now
      </Link>
    </div>
  );
}
function renderFeature(e) {
  return (
    <li key={e} className="text-slate-200 flex items-start">
      <span className="shrink-0 w-5 h-5 sm:w-6 sm:h-6 mt-px rounded-full bg-[#6cc255]/15 text-[#6cc255] flex items-center justify-center mr-2.5 text-xs sm:text-sm font-bold">
        ✓
      </span>
      <span>{e}</span>
    </li>
  );
}
