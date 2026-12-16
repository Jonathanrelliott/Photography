import { motion } from "framer-motion";
import {
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Coins,
  Download,
  LoaderCircle,
  Lock,
  MapPin,
  UserCheck,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { CheckoutPanel, CheckoutSuccess, useCheckout } from "../components/CheckoutPanel.jsx";
import { BackgroundWords } from "../components/home/BackgroundWords.jsx";
import { dropInItem, staggerContainer } from "../components/home/Hero.jsx";
import { PackageCategoryToggle, pricingCards, pricingCardsFor } from "../components/home/Pricing.jsx";
import { usePackages } from "../lib/usePackages.js";
import { useAuth } from "../context/AuthContext.jsx";
import { blockDate, createBooking, getAvailability, unblockDate } from "../lib/api.js";
import { loginPath } from "../lib/authRedirect.js";
import { OUTSIDE_SERVICE_AREA, SERVICE_RADIUS_MILES, isInServiceArea } from "../../server/lib/serviceArea.js";
import { BOOKINGS_PAUSED, CREDITS_ENABLED, PAYMENTS_ENABLED } from "../lib/features.js";
import { formatLongDate, formatTimeOfDay } from "../lib/dates.js";
import {
  CREDIT_BUNDLES,
  DEFAULT_PACKAGE_CATEGORY,
  categoryForPackage,
  formatPrice,
  getProduct,
  lowestPackagePriceCents,
} from "../lib/pricing.js";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const B = ["S", "M", "T", "W", "T", "F", "S"];
function V(e) {
  let t = String(e.getMonth() + 1).padStart(2, "0"),
    n = String(e.getDate()).padStart(2, "0");
  return `${e.getFullYear()}-${t}-${n}`;
}
function H(e) {
  return new Date(e.getFullYear(), e.getMonth(), 1);
}
function U(e, t) {
  return new Date(e.getFullYear(), e.getMonth() + t, 1);
}
function W(e) {
  let t = e.getDay(),
    n = new Date(e.getFullYear(), e.getMonth() + 1, 0).getDate(),
    r = Array.from(
      {
        length: t,
      },
      () => null,
    );
  for (let t = 1; t <= n; t += 1) r.push(new Date(e.getFullYear(), e.getMonth(), t));
  return r;
}
function AvailabilityCalendar({ value: e = "", onChange: t, manageMode: n = false, monthsAhead: r = 12 }) {
  let i = useMemo(() => {
      let e = new Date();
      return new Date(e.getFullYear(), e.getMonth(), e.getDate());
    }, []),
    [a, o] = useState(() => H(i)),
    [s, c] = useState(new Set()),
    [l, d] = useState(new Set()),
    [f, p] = useState(true),
    [h, g] = useState(""),
    [_, v] = useState(""),
    y = useMemo(() => W(a), [a]),
    x = V(a),
    S = V(new Date(a.getFullYear(), a.getMonth() + 1, 0));
  useEffect(() => {
    let e = false;
    return (
      (async () => {
        e || (p(true), g(""));
        try {
          let t = await getAvailability(x, S);
          if (e) return;
          c(new Set(t.blocked || []));
          d(new Set(t.booked || []));
        } catch (t) {
          if (e) return;
          g(t.message || "Could not load availability");
          c(new Set());
          d(new Set());
        } finally {
          e || p(false);
        }
      })(),
      () => {
        e = true;
      }
    );
  }, [x, S]);
  let w = useMemo(() => H(U(i, r)), [i, r]),
    E = a > H(i),
    O = a < w,
    k = async (r, i, a) => {
      if (n) {
        v(i);
        g("");
        try {
          s.has(i)
            ? (await unblockDate(i),
              c((e) => {
                let t = new Set(e);
                return (t.delete(i), t);
              }))
            : (await blockDate(i, null), c((e) => new Set(e).add(i)));
        } catch (e) {
          g(e.message || "Could not update availability");
        } finally {
          v("");
        }
        return;
      }
      a || t?.(e === i ? "" : i);
    };
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => E && o(U(a, -1))}
          disabled={!E}
          aria-label="Previous month"
          className="w-11 h-11 pointer-fine:w-9 pointer-fine:h-9 flex items-center justify-center rounded-md border border-cream/10 text-cream/70 hover:text-accent hover:border-accent/60 disabled:opacity-25 disabled:hover:text-cream/70 disabled:hover:border-cream/10 cursor-pointer disabled:cursor-default transition-colors"
        >
          <ChevronLeft className="w-5 h-5 pointer-fine:w-4 pointer-fine:h-4" />
        </button>
        <p className="font-varsity text-base text-cream flex items-center gap-2" aria-live="polite">
          {a.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
          {f && <LoaderCircle className="w-3.5 h-3.5 animate-spin text-cream/40" />}
        </p>
        <button
          type="button"
          onClick={() => O && o(U(a, 1))}
          disabled={!O}
          aria-label="Next month"
          className="w-11 h-11 pointer-fine:w-9 pointer-fine:h-9 flex items-center justify-center rounded-md border border-cream/10 text-cream/70 hover:text-accent hover:border-accent/60 disabled:opacity-25 disabled:hover:text-cream/70 disabled:hover:border-cream/10 cursor-pointer disabled:cursor-default transition-colors"
        >
          <ChevronRight className="w-5 h-5 pointer-fine:w-4 pointer-fine:h-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {B.map((e, t) => (
          <div key={t} className="text-center text-xs font-bold text-cream/40 uppercase py-1">
            {e}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {y.map((t, r) => {
          if (!t) return <div key={`pad-${r}`} />;
          let a = V(t),
            o = t < i,
            c = t.getTime() === i.getTime(),
            u = s.has(a),
            d = l.has(a),
            f = o || u || d,
            p = e === a,
            h = _ === a,
            g =
              p && !n
                ? "bg-accent border border-accent text-ink font-black shadow-[0_0_16px_rgba(108,194,85,0.45)]"
                : o
                  ? "text-cream/20"
                  : d
                    ? "cal-day-booked border border-red-400/50 text-red-200 line-through decoration-2"
                    : u
                      ? "cal-day-blocked border border-cream/15 text-cream/40 line-through"
                      : "bg-cream/6 border border-cream/10 text-cream hover:border-accent hover:text-accent";
          let v = n ? !o && !d : !f,
            y = d ? " — booked" : u ? " — unavailable" : o ? " — past" : "";
          return (
            <button
              key={a}
              type="button"
              disabled={!v || h}
              onClick={() => k(t, a, f)}
              aria-label={`${t.toDateString()}${y}`}
              aria-pressed={p}
              className={`relative h-12 pointer-fine:h-11 rounded-md text-base pointer-fine:text-sm font-semibold tabular-nums transition-colors ${g} ${v ? "cursor-pointer" : "cursor-default"} disabled:cursor-default`}
            >
              {h ? <LoaderCircle className="w-3 h-3 animate-spin mx-auto" /> : t.getDate()}
              {c && !p && (
                <span
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-cream/60">
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-sm bg-cream/6 border border-cream/15" />
          {" Open"}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-sm bg-accent" />
          {" Your date"}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-sm cal-day-booked border border-red-400/50" />
          {" Booked"}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-sm cal-day-blocked border border-cream/15" />
          {" Unavailable"}
        </span>
        {n && <span className="text-accent">Tap a day to block or unblock it.</span>}
      </div>
      {h && <p className="mt-2 text-sm sm:text-xs text-red-400">{h}</p>}
    </div>
  );
}
const G = ["09:00", "10:00", "12:00", "13:00", "15:00", "16:30", "17:00", "18:00", "19:00"];
function TimeSelect(e) {
  let { id: n, value: r, onChange: i, label: a, required: o } = e,
    s = n === undefined ? "start-time" : n,
    c = r === undefined ? "" : r,
    l = a === undefined ? "Game starts" : a,
    u = o !== undefined && o;
  let m = (e) => i?.(e.target.value);
  let g = G.map((e) => {
    let t = c === e;
    return (
      <button
        key={e}
        type="button"
        onClick={() => i?.(t ? "" : e)}
        aria-pressed={t}
        className={`min-h-11 pointer-fine:min-h-9 px-1 rounded-md border text-sm pointer-fine:text-xs font-semibold tabular-nums whitespace-nowrap transition-colors cursor-pointer touch-manipulation ${t ? "bg-accent border-accent text-ink" : "bg-cream/6 border-cream/10 text-cream/80 hover:border-accent hover:text-accent"}`}
      >
        {formatTimeOfDay(e)}
      </button>
    );
  });
  return (
    <div>
      <label
        htmlFor={s}
        className="flex items-center gap-2 text-sm sm:text-xs font-semibold text-cream/75 mb-2 sm:uppercase sm:tracking-[0.14em]"
      >
        <Clock className="w-4 h-4 text-accent" /> {l}
      </label>
      <input
        id={s}
        type="time"
        step={900}
        required={u}
        value={c}
        onChange={m}
        className="w-full min-h-12 px-4 py-2.5 bg-ink/70 border border-cream/15 rounded-md text-xl font-bold text-cream tabular-nums [color-scheme:dark] focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
      />
      <div className="mt-3 grid grid-cols-3 gap-1.5" role="group" aria-label="Common start times">
        {g}
      </div>
      <p className="mt-3 text-xs text-cream/50">I'll arrive early to catch warmups.</p>
    </div>
  );
}
function BookingForm(e) {
  let { galleryId: n, returnPath: r } = e,
    a = n === undefined ? null : n,
    o = r === undefined ? "/booking" : r,
    { user: s } = useAuth(),
    c = useCheckout(),
    [l, u] = useState(""),
    [d, f] = useState(""),
    [g, _] = useState(null),
    v = !s && !a,
    y = async (e) => {
      if ((f(""), !s && !l.trim())) {
        f("Enter the email address we should send your download link to.");
        return;
      }
      _(e);
      await c.start(
        {
          productKey: e.key,
          galleryId: a,
          email: s ? null : l.trim(),
          returnPath: o,
        },
        {
          key: e.key,
        },
      );
    };
  let b = y,
    C = d || c.error;
  let T = v && (
    <div className="max-w-md mx-auto mb-6 p-4 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
      <p className="text-sm text-slate-200 font-semibold mb-1">Sign in to buy a bundle</p>
      <p className="text-xs text-slate-400">
        Bundles add download credits to your account, spendable on any photo.{" "}
        <Link to={loginPath("/booking")} className="tap-area text-[#6cc255] underline underline-offset-2">
          Sign in or create an account
        </Link>{" "}
        — or open your gallery, pick the photos you want, and check out there. We'll work out the cheapest
        bundle for you, no account needed.
      </p>
    </div>
  );
  let E = !s && !v && (
    <div className="max-w-md mx-auto mb-6">
      <label htmlFor="buy-email" className="block text-xs text-slate-400 mb-1.5">
        Where should we send your download link?
      </label>
      <input
        id="buy-email"
        type="email"
        value={l}
        onChange={(e) => u(e.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
        className="w-full px-3 py-2.5 bg-slate-900/60 border border-slate-800 rounded-lg text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#6cc255]"
      />
      <p className="mt-1.5 text-2xs text-slate-500">
        Your link is permanent — you can download your photos any time, without an account.
      </p>
    </div>
  );
  let D = C && (
    <p className="max-w-md mx-auto mb-6 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 text-center">
      {C}
    </p>
  );
  let O = CREDIT_BUNDLES.map((e) => (
    <div
      key={e.key}
      className={`relative flex flex-col justify-between p-4 sm:p-5 rounded-xl border transition-all duration-300 hover:scale-[1.02] ${e.highlight ? "border-[#6cc255] bg-gradient-to-b from-slate-900/90 to-slate-900/40 shadow-[0_0_30px_rgba(108,194,85,0.15)]" : "border-slate-800/80 bg-slate-900/30"}`}
    >
      {e.highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#6cc255] text-slate-950 px-3 py-0.5 rounded-full text-3xs font-bold tracking-wider uppercase">
          Best Seller
        </div>
      )}
      <div>
        <div className="flex items-baseline justify-between mb-1">
          <h3 className="text-sm sm:text-base font-bold text-white">{e.name}</h3>
          <div className="text-xl sm:text-2xl font-extrabold text-[#6cc255]">{formatPrice(e.priceCents)}</div>
        </div>
        <p className="text-xs text-slate-400 mb-1">{e.description}</p>
        <p className="text-2xs text-slate-500 mb-4">
          {formatPrice(Math.round(e.priceCents / e.credits))}
          {" per photo"}
        </p>
      </div>
      <button
        type="button"
        onClick={() => b(e)}
        disabled={c.isBusy || v}
        className={`inline-flex items-center justify-center gap-2 w-full min-h-11 py-2.5 text-xs sm:text-sm rounded-lg font-bold tracking-wide transition-all duration-300 active:scale-95 disabled:opacity-60 cursor-pointer ${e.highlight ? "bg-[#6cc255] text-slate-950 hover:bg-[#7ad362]" : "bg-slate-900/60 border border-[#6cc255]/60 text-[#6cc255] hover:bg-[#6cc255] hover:text-slate-950"}`}
      >
        {c.busyKey === e.key ? (
          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Coins className="w-3.5 h-3.5" />
        )}
        {c.busyKey === e.key ? "Opening…" : "Buy now"}
      </button>
    </div>
  ));
  let j = c.clientSecret && !c.completed && (
    <CheckoutPanel
      clientSecret={c.clientSecret}
      amountTotal={c.amountTotal}
      returnUrl={c.returnUrl}
      purchaseId={c.purchaseId}
      accessToken={c.accessToken}
      subtotalCents={c.subtotalCents}
      discountCents={c.discountCents}
      discountCode={c.discountCode}
      title={g ? `${g.name} · ${formatPrice(g.priceCents)}` : "Checkout"}
      onClose={c.close}
      onComplete={c.complete}
    />
  );
  let M = c.completed && <CheckoutSuccess />;
  return (
    <section id="downloads" className="relative w-full px-4 sm:px-8 py-12 sm:py-16">
      <div className="max-w-4xl mx-auto text-center mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-semibold text-[#6cc255] mb-1 sm:mb-2 tracking-wide">
          Photo Downloads
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Buy full-resolution downloads on their own — no session booking needed.
        </p>
      </div>
      {T}
      {E}
      {D}
      <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {O}
      </div>
      <p className="max-w-md mx-auto mt-6 text-2xs text-slate-500 text-center flex items-center justify-center gap-1.5">
        <Lock className="w-3 h-3" />
        Payments are processed by Stripe. We never see your card details.
      </p>
      {j}
      {M}
    </section>
  );
}
const K = CREDITS_ENABLED && PAYMENTS_ENABLED;
const fe = [
  "Softball",
  "Baseball",
  "Football",
  "Basketball",
  "Lacrosse",
  "Individual Athlete Sessions",
  "Full Team Coverage",
  "Community & Team Events",
];
const pe = [
  breadcrumbJsonLd([
    {
      name: "Home",
      path: "/",
    },
    {
      name: "Booking",
      path: "/booking",
    },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "EditGenlx Photography Packages",
    itemListElement: pricingCards().map((e) => ({
      "@type": "Offer",
      price: e.price.replace(/[^0-9.]/g, ""),
      priceCurrency: "USD",
      itemOffered: {
        "@type": "Service",
        name: e.name,
        description: e.features.join(", "),
      },
    })),
  },
];
const q =
  "w-full min-h-12 px-4 py-3 bg-ink/70 border border-cream/15 rounded-md text-base sm:text-sm text-cream placeholder-cream/35 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors";
const J = "block text-sm sm:text-xs font-semibold text-cream/75 mb-1.5 sm:uppercase sm:tracking-[0.14em]";
const Y = "rounded-md border border-cream/10 bg-ink-soft/60 backdrop-blur-sm";
const me = [
  {
    icon: MapPin,
    text: "West Bend + 50 miles",
  },
  {
    icon: Clock,
    text: "Galleries in 3–5 days",
  },
  PAYMENTS_ENABLED
    ? { icon: Lock, text: "Secure Stripe checkout" }
    : { icon: CircleCheck, text: "Pay after we confirm" },
];
function he(e) {
  let t = (e?.full_name || "").trim();
  return t && !t.includes("@") ? t : "";
}
function X(e) {
  let { n, children: r, aside: i } = e,
    a = String(n),
    o = a.padStart(2, "0");
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 mb-5">
      <h2 className="flex items-baseline gap-3 text-2xl sm:text-3xl font-black text-cream leading-none">
        <span className="font-varsity text-sm text-accent tracking-[0.3em] tabular-nums">{o}</span>
        {r}
      </h2>
      {i}
    </div>
  );
}
function Z(e) {
  let { label: n, children: r } = e;
  return (
    <div>
      <dt className="text-cream/45 uppercase tracking-[0.14em] text-xs">{n}</dt>
      <dd className="mt-1 text-cream">{r}</dd>
    </div>
  );
}
function Booking() {
  usePackages();
  useSEO({
    title: "Book a Sports Photographer · Packages & Pricing",
    description: `Book EditGenlx for sports and event photography in West Bend, WI and within 50 miles. Team and individual-athlete packages from ${formatPrice(lowestPackagePriceCents())}, an open-date calendar, and secure checkout.`,
    path: "/booking",
    jsonLd: pe,
  });
  let [t] = useSearchParams(),
    { hash: r } = useLocation(),
    a = useRef(null),
    o = useRef(null),
    u = t.get("package") || "",
    { user: f, profile: p } = useAuth(),
    h = !!p?.isAdmin,
    [g, b] = useState({
      package_key: pricingCards().find((e) => e.name === u || e.key === u)?.key || "",
      client_name: "",
      client_email: "",
      client_phone: "",
      event_type: "",
      event_date: "",
      event_time: "",
      location: "",
      event_zip: "",
      message: "",
    }),
    [C, T] = useState(() => (u ? categoryForPackage(u) : DEFAULT_PACKAGE_CATEGORY)),
    [D, ne] = useState(""),
    [L, B] = useState(false),
    [V, H] = useState(""),
    [U, W] = useState(false),
    G = useCheckout(),
    Q = pricingCards().find((e) => e.key === g.package_key) || null,
    addOnKey = K && f && D ? D : null,
    ge = (getProduct(g.package_key)?.priceCents || 0) + (getProduct(addOnKey)?.priceCents || 0),
    lastBooking = useRef(null),
    _e = /elite/.test(g.package_key),
    [ve, ye] = useState(null);
  f &&
    p &&
    ve !== f.id &&
    (ye(f.id),
    b((e) => ({
      ...e,
      client_name: e.client_name || he(p),
      client_email: e.client_email || f.email || "",
      client_phone: e.client_phone || p.phone || "",
    })));
  let be = !!f && ve === f.id;
  useEffect(() => {
    if (!r) return;
    let e = document.getElementById(r.slice(1));
    e &&
      e.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }, [r]);
  let $ = (e) => (t) =>
      b((n) => ({
        ...n,
        [e]: t.target.value,
      })),
    xe = () =>
      a.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    Se = (e) => {
      g.package_key !== e.key &&
        window.matchMedia("(max-width: 1023px)").matches &&
        setTimeout(
          () =>
            o.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            }),
          120,
        );
      b((t) => {
        let n = t.package_key === e.key;
        return {
          ...t,
          package_key: n ? "" : e.key,
          ...(n
            ? {
                event_date: "",
              }
            : {}),
        };
      });
    };
  return BOOKINGS_PAUSED ? (
    <section
      className={`touch-page relative w-full min-h-screen px-4 py-24 text-slate-100 flex flex-col items-center justify-center ${K ? "gap-8" : ""}`}
    >
      <BackgroundWords text="Back soon" />
      <div className={`relative max-w-md w-full text-center p-8 ${Y}`}>
        <CalendarDays className="w-12 h-12 text-accent mx-auto mb-4" />
        <h1 className="text-3xl font-black text-cream leading-none">Booking is temporarily unavailable</h1>
        <p className="mt-4 text-sm text-cream/70">
          We're not taking new bookings right now. Please check back soon. If you already have a session booked,
          nothing has changed.
        </p>
        <p className="mt-3 text-sm text-cream/70">
          Questions?{" "}
          <a href="mailto:support@editgenlx.com" className="tap-area text-accent underline underline-offset-2">
            support@editgenlx.com
          </a>
        </p>
        <Link
          to="/galleries"
          className="mt-6 inline-flex items-center justify-center min-h-12 px-6 rounded-full bg-accent text-ink text-sm font-bold uppercase tracking-[0.14em]"
        >
          Browse galleries
        </Link>
      </div>
      {K && <BookingForm returnPath="/booking" />}
    </section>
  ) : U ? (
    <section className="touch-page relative w-full min-h-screen px-4 py-24 text-slate-100 flex items-center justify-center">
      <BackgroundWords text="See you on game day" />
      <div className={`relative max-w-md w-full text-center p-8 ${Y}`}>
        <CircleCheck className="w-12 h-12 text-accent mx-auto mb-4" />
        <span className="font-varsity text-accent text-xs tracking-[0.3em] uppercase">Request received</span>
        <h1 className="mt-2 text-3xl font-black text-cream leading-none">You're on the list</h1>
        <p className="mt-4 text-sm text-cream/70">
          {"Thanks, "}
          {g.client_name.split(" ")[0] || "there"}
          {". We'll email you at "}
          {g.client_email}
          {" shortly to confirm your session."}
        </p>
      </div>
    </section>
  ) : (
    <section className="touch-page relative w-full min-h-screen px-4 sm:px-8 pt-24 pb-16 sm:pt-32 sm:pb-24 text-slate-100">
      <BackgroundWords text="Book game day" />
      <div className="relative max-w-6xl mx-auto">
        <motion.header variants={staggerContainer} initial="hidden" animate="show" className="mb-12 sm:mb-16">
          <motion.span
            variants={dropInItem}
            className="block font-varsity text-accent text-xs sm:text-sm tracking-[0.3em] uppercase"
          >
            Booking & pricing
          </motion.span>
          <motion.h1
            variants={dropInItem}
            className="mt-2 font-campus text-5xl sm:text-7xl text-cream leading-[0.95]"
          >
            Lock in game day
          </motion.h1>
          <motion.p variants={dropInItem} className="mt-4 max-w-xl text-cream/70">
            {PAYMENTS_ENABLED
              ? "Pick a package and an open date, then pay securely to lock it in."
              : "Pick a package and an open date, and send your request — we'll confirm the date and payment by email."} See the{" "}
            <Link to="/faq" className="tap-area text-accent underline underline-offset-2">
              FAQ
            </Link>{" "}
            for payment and delivery details.
          </motion.p>
          <motion.p variants={dropInItem} className="mt-3 flex items-center gap-2 text-sm font-semibold text-accent">
            <MapPin className="w-4 h-4 shrink-0" />
            We photograph events in Wisconsin, within {SERVICE_RADIUS_MILES} miles of West Bend.
          </motion.p>
          <motion.ul variants={dropInItem} className="mt-6 flex flex-wrap gap-x-6 gap-y-2 list-none p-0">
            {me.map(({ icon: Ce_, text: t }) => (
              <li
                key={t}
                className="flex items-center gap-2 text-sm text-cream/60 uppercase tracking-[0.12em]"
              >
                <Ce_ className="w-4 h-4 text-accent" /> {t}
              </li>
            ))}
          </motion.ul>
        </motion.header>
        <div ref={a} className="mb-14 sm:mb-20 scroll-mt-24">
          <X n={1}>Choose a package</X>
          <div className="mb-8">
            <PackageCategoryToggle
              value={C}
              onChange={(e) => {
                T(e);
                b((t) =>
                  t.package_key && categoryForPackage(t.package_key) !== e
                    ? {
                        ...t,
                        package_key: "",
                        event_date: "",
                      }
                    : t,
                );
              }}
              idPrefix="booking"
            />
          </div>
          <div
            key={C}
            id={`booking-panel-${C}`}
            role="tabpanel"
            aria-labelledby={`booking-tab-${C}`}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 items-stretch"
          >
            {pricingCardsFor(C).map((e, t) => {
              let n = g.package_key === e.key;
              return (
                <button
                  key={e.key}
                  type="button"
                  onClick={() => Se(e)}
                  aria-pressed={n}
                  className={`group relative flex flex-col text-left p-5 sm:p-6 rounded-md border transition-[border-color,background-color,box-shadow,translate] duration-300 cursor-pointer touch-manipulation active:scale-[0.99] hover:-translate-y-1 ${n ? "border-accent bg-accent/10 shadow-[0_0_30px_rgba(108,194,85,0.18)]" : e.highlight ? "border-accent/40 bg-ink-soft/70 hover:border-accent/70" : "border-cream/10 bg-ink-soft/50 hover:border-cream/30"}`}
                >
                  {e.highlight && (
                    <span className="absolute -top-3 left-5 px-2.5 py-0.5 rounded-sm bg-accent text-ink text-2xs font-bold uppercase tracking-[0.16em]">
                      Most popular
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute top-5 right-5 w-6 h-6 rounded-sm border-2 flex items-center justify-center transition-colors ${n ? "bg-accent border-accent" : "border-cream/25 group-hover:border-cream/50"}`}
                  >
                    {n && <Check className="w-4 h-4 text-ink" />}
                  </span>
                  <span className="font-varsity text-xs text-cream/40 tracking-[0.3em] tabular-nums">
                    {String(t + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-1 pr-8 font-varsity text-xl font-bold text-cream">{e.name}</span>
                  <span className="mt-3 text-5xl font-black text-accent tracking-tight leading-none">
                    {e.price}
                  </span>
                  <span className="block my-5 h-px bg-cream/10" />
                  <ul className="space-y-2.5 text-sm sm:text-base list-none p-0">
                    {e.features.map((e) => (
                      <li key={e} className="flex items-start gap-2.5 text-cream/80">
                        <Check className="w-4 h-4 mt-1 shrink-0 text-accent" />
                        <span>{e}</span>
                      </li>
                    ))}
                  </ul>
                  <span
                    className={`mt-auto pt-6 text-xs font-bold uppercase tracking-[0.18em] ${n ? "text-accent" : "text-cream/45 group-hover:text-cream/70"}`}
                  >
                    {n ? "Selected — tap to clear" : "Select package"}
                  </span>
                </button>
              );
            })}
          </div>
          {K && Q && (
            <div className={`mt-6 p-5 sm:p-6 ${Y}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4">
                <h3 className="flex items-center gap-2 font-varsity text-base text-cream">
                  <Download className="w-4 h-4 text-accent" />
                  {" Add download credits"}
                  <span className="font-sans text-xs text-cream/45 normal-case tracking-normal">
                    optional
                  </span>
                </h3>
                {f && typeof p?.download_credits == "number" && (
                  <span className="text-xs text-cream/50">
                    {"You have "}
                    {p.download_credits}
                    {" credit"}
                    {p.download_credits === 1 ? "" : "s"}
                  </span>
                )}
              </div>
              {f ? (
                <>
                  <div
                    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
                    role="group"
                    aria-label="Download credit bundles"
                  >
                    {CREDIT_BUNDLES.map((e) => {
                      let t = D === e.key;
                      return (
                        <button
                          key={e.key}
                          type="button"
                          onClick={() => ne(t ? "" : e.key)}
                          aria-pressed={t}
                          className={`flex flex-col items-start gap-0.5 p-3 rounded-md border text-left transition-colors cursor-pointer touch-manipulation ${t ? "bg-accent/15 border-accent" : "bg-cream/4 border-cream/10 hover:border-cream/30"}`}
                        >
                          <span
                            className={`text-lg font-black leading-none ${t ? "text-accent" : "text-cream"}`}
                          >
                            {e.credits}{" "}
                            <span className="text-xs font-semibold text-cream/55">
                              credit{e.credits === 1 ? "" : "s"}
                            </span>
                          </span>
                          <span className="text-sm text-cream/70">{formatPrice(e.priceCents)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs text-cream/50">
                    One credit = one full-resolution download from any gallery. They go on your account the
                    moment payment clears.
                  </p>
                </>
              ) : (
                <p className="text-sm text-cream/60">
                  <Link
                    to={loginPath("/booking")}
                    className="tap-area text-accent underline underline-offset-2"
                  >
                    Sign in
                  </Link>{" "}
                  to add download credits to this booking and pay for both at once.
                </p>
              )}
            </div>
          )}
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!isInServiceArea(g.event_zip)) {
              H(OUTSIDE_SERVICE_AREA);
              return;
            }
            B(true);
            H("");
            try {
              // Closing the payment form and pressing the button again pays for the
              // same booking rather than filing a second one.
              let formKey = JSON.stringify(g);
              if (lastBooking.current?.formKey !== formKey) {
                let { booking } = await createBooking({
                  ...g,
                  package: Q?.name || "",
                });
                lastBooking.current = { formKey, id: booking.id };
              }
              if (Q && PAYMENTS_ENABLED) {
                await G.start(
                  {
                    productKey: Q.key,
                    addOnKey,
                    bookingId: lastBooking.current.id,
                    email: g.client_email,
                    returnPath: "/booking",
                  },
                  { key: Q.key },
                );
                return;
              }
              W(true);
            } catch (e) {
              e.status === 409 &&
                b((e) => ({
                  ...e,
                  event_date: "",
                }));
              H(e.message || "Could not submit your request. Please try again.");
            } finally {
              B(false);
            }
          }}
        >
          <div ref={o} className="scroll-mt-24">
            <X n={2}>Pick a date & start time</X>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] items-stretch">
              {Q || h ? (
                <div className={`p-4 sm:p-6 ${Y}`}>
                  <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_13rem] md:gap-8">
                    <div>
                      <AvailabilityCalendar
                        value={g.event_date}
                        onChange={(e) =>
                          b((t) => ({
                            ...t,
                            event_date: e,
                          }))
                        }
                        manageMode={h}
                      />
                      {h && (
                        <p className="mt-3 text-sm sm:text-xs text-accent">
                          You're signed in as an admin — tapping a day blocks or unblocks it for clients.
                        </p>
                      )}
                    </div>
                    <div className="md:border-l md:border-cream/10 md:pl-8">
                      <TimeSelect
                        id="booking-start-time"
                        label={_e ? "First game starts" : "Game starts"}
                        value={g.event_time}
                        onChange={(e) =>
                          b((t) => ({
                            ...t,
                            event_time: e,
                          }))
                        }
                        required={!!g.event_date}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={xe}
                  className="min-h-64 w-full flex flex-col items-center justify-center gap-3 px-4 py-10 rounded-md border border-dashed border-cream/20 bg-ink-soft/30 text-base sm:text-sm text-cream/55 hover:border-accent hover:text-accent transition-colors cursor-pointer"
                >
                  <CalendarDays className="w-7 h-7" />
                  Pick a package above to see open dates
                </button>
              )}
              <aside className={`flex flex-col p-5 sm:p-6 ${Y}`}>
                <span className="font-varsity text-accent text-xs tracking-[0.3em] uppercase">
                  Your session
                </span>
                <dl className="mt-5 space-y-4 text-sm">
                  <Z label="Package">
                    {Q ? (
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-varsity text-lg">{Q.name}</span>
                        <span className="text-cream/70">{Q.price}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={xe}
                        className="text-cream/55 hover:text-accent underline underline-offset-2 cursor-pointer touch-exempt"
                      >
                        None yet — choose one
                      </button>
                    )}
                  </Z>
                  {null}
                  <Z label="Date">
                    {g.event_date ? (
                      formatLongDate(g.event_date)
                    ) : (
                      <span className="text-cream/50">Not picked</span>
                    )}
                  </Z>
                  <Z label={_e ? "First game" : "Game starts"}>
                    {g.event_time ? (
                      formatTimeOfDay(g.event_time)
                    ) : (
                      <span className="text-cream/50">Not set</span>
                    )}
                  </Z>
                </dl>
                <div className="mt-auto pt-6">
                  <div className="h-px bg-cream/10 mb-5" />
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-cream/60 uppercase tracking-[0.14em] text-xs">Total</span>
                    <span className="text-4xl font-black text-accent tracking-tight leading-none">
                      {Q ? formatPrice(ge) : "—"}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
          <div className="mt-14 sm:mt-20">
            <X
              n={3}
              aside={
                be && (
                  <span className="flex items-center gap-1.5 text-xs text-cream/55">
                    <UserCheck className="w-4 h-4 text-accent" />
                    {" Filled in from your account"}
                  </span>
                )
              }
            >
              Your details
            </X>
            <div className={`p-4 sm:p-6 grid gap-5 sm:grid-cols-2 ${Y}`}>
              <div>
                <label htmlFor="booking-name" className={J}>
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  placeholder="Jane Doe"
                  autoComplete="name"
                  value={g.client_name}
                  onChange={$("client_name")}
                  className={q}
                />
              </div>
              <div>
                <label htmlFor="booking-email" className={J}>
                  Email
                </label>
                <input
                  id="booking-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  value={g.client_email}
                  onChange={$("client_email")}
                  className={q}
                />
              </div>
              <div>
                <label htmlFor="booking-phone" className={J}>
                  Phone
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  autoComplete="tel"
                  inputMode="tel"
                  value={g.client_phone}
                  onChange={$("client_phone")}
                  className={q}
                />
              </div>
              <div>
                <label htmlFor="booking-event-type" className={J}>
                  Event Type
                </label>
                <input
                  id="booking-event-type"
                  type="text"
                  placeholder="e.g. Football, Basketball"
                  value={g.event_type}
                  onChange={$("event_type")}
                  className={q}
                />
              </div>
              <div>
                <label htmlFor="booking-zip" className={J}>
                  Event ZIP code
                </label>
                <input
                  id="booking-zip"
                  type="text"
                  required
                  placeholder="53095"
                  inputMode="numeric"
                  maxLength={5}
                  value={g.event_zip}
                  onChange={(e) => {
                    let zip = e.target.value.replace(/\D/g, "").slice(0, 5);
                    b((t) => ({ ...t, event_zip: zip }));
                  }}
                  aria-invalid={g.event_zip.length === 5 && !isInServiceArea(g.event_zip)}
                  aria-describedby="booking-zip-note"
                  className={q}
                />
                <p id="booking-zip-note" role="status" className="mt-2 text-xs text-red-300 empty:hidden">
                  {g.event_zip.length === 5 && !isInServiceArea(g.event_zip) ? OUTSIDE_SERVICE_AREA : ""}
                </p>
              </div>
              <div>
                <label htmlFor="booking-location" className={J}>
                  Location
                </label>
                <input
                  id="booking-location"
                  type="text"
                  placeholder="Venue or address"
                  autoComplete="street-address"
                  value={g.location}
                  onChange={$("location")}
                  className={q}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="booking-message" className={J}>
                  Message
                </label>
                <textarea
                  id="booking-message"
                  rows={4}
                  placeholder="Anything else we should know? Tournament schedule, jersey numbers…"
                  value={g.message}
                  onChange={$("message")}
                  className={`${q} resize-none`}
                />
              </div>
            </div>
          </div>
          <div
            className={`mt-6 p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5 ${Y}`}
          >
            <div className="space-y-2 text-xs text-cream/50 md:max-w-md">
              {(V || G.error) && (
                <p className="p-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-300 text-sm">
                  {V || G.error}
                </p>
              )}
              {Q && PAYMENTS_ENABLED ? (
                <p className="flex items-start gap-1.5">
                  <Lock className="w-3.5 h-3.5 mt-px shrink-0" />
                  Secure checkout by Stripe. Your date is confirmed once payment clears.
                </p>
              ) : Q ? (
                <p>No payment now — we'll confirm your date and send payment details by email.</p>
              ) : (
                <p>No package selected — we'll email you a quote instead of taking payment now.</p>
              )}
              <p>
                By submitting, you agree to our{" "}
                <Link to="/terms" className="tap-area hover:text-accent underline">
                  Terms
                </Link>
                {" and"}{" "}
                <Link to="/privacy" className="tap-area hover:text-accent underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
            <button
              type="submit"
              disabled={L}
              className="shrink-0 w-full md:w-auto md:min-w-72 inline-flex items-center justify-center gap-2 min-h-14 px-8 py-3 bg-accent text-ink font-bold uppercase tracking-[0.14em] text-sm rounded-md shadow-[0_0_24px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] hover:shadow-[0_0_34px_rgba(108,194,85,0.6)] transition-[background-color,box-shadow] cursor-pointer disabled:opacity-50"
            >
              {L && <LoaderCircle className="w-4 h-4 animate-spin" />}
              {L
                ? "Working…"
                : Q && PAYMENTS_ENABLED
                  ? `Continue to payment · ${formatPrice(ge)}`
                  : Q
                    ? "Request booking"
                    : "Request a quote"}
            </button>
          </div>
        </form>
      </div>
      {K && (
        <div className="relative mt-16 sm:mt-24">
          <BookingForm returnPath="/booking" />
        </div>
      )}
      <div className="relative max-w-3xl mx-auto text-center mt-16 sm:mt-24">
        <h2 className="flex items-center justify-center gap-2 font-varsity text-sm text-cream uppercase tracking-[0.2em] mb-4">
          <Camera className="w-4 h-4 text-accent" />
          {" Services offered"}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {fe.map((e) => (
            <span
              key={e}
              className="px-3 py-1.5 bg-ink-soft/60 border border-cream/10 rounded-sm text-sm sm:text-xs text-cream/70"
            >
              {e}
            </span>
          ))}
        </div>
      </div>
      {G.clientSecret && !G.completed && (
        <CheckoutPanel
          clientSecret={G.clientSecret}
          amountTotal={G.amountTotal}
          returnUrl={G.returnUrl}
          purchaseId={G.purchaseId}
          accessToken={G.accessToken}
          subtotalCents={G.subtotalCents}
          discountCents={G.discountCents}
          discountCode={G.discountCode}
          title={Q ? `${Q.name} · ${formatPrice(ge)}` : "Checkout"}
          onClose={G.close}
          onComplete={G.complete}
        />
      )}
      {G.completed && <CheckoutSuccess message="Session booked" next="receipt" />}
    </section>
  );
}
export default Booking;
