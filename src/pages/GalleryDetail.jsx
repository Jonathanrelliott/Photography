import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  CalendarClock,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Coins,
  Download,
  Heart,
  KeyRound,
  ListChecks,
  LoaderCircle,
  Lock,
  Mail,
  MessageSquare,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Stamp,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CheckoutPanel, CheckoutSuccess, useCheckout } from "../components/CheckoutPanel.jsx";
import { FadeInImage } from "../components/FadeInImage.jsx";
import { GalleryDetailSkeleton } from "../components/GallerySkeletons.jsx";
import { MagneticLink } from "../components/MagneticLink.jsx";
import { WatermarkOverlay, resolveWatermark, shouldShowWatermark } from "../components/WatermarkOverlay.jsx";
import { BackgroundWords } from "../components/home/BackgroundWords.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  claimGallery,
  claimGalleryWithPassword,
  downloadWithCredit,
  downloadZip,
  favoritePhoto,
  getGallery,
  getGalleryFavorites,
  getGalleryPricing,
  getMe,
  getMyGalleries,
  getOwnedPhotos,
  preRegisterForGallery,
  requestDownload,
  submitGalleryFeedback,
  unfavoritePhoto,
} from "../lib/api.js";
import { loginPath } from "../lib/authRedirect.js";
import { useCaptureGuard } from "../lib/captureGuard.js";
import { formatDate, formatShortDate, formatTime } from "../lib/dates.js";
import { clientLabel } from "../lib/displayName.js";
import { CREDITS_ENABLED, PAYMENTS_ENABLED } from "../lib/features.js";
import { EarlyBirdIncludes, earlyBirdWindow } from "../lib/galleryEarlyBirdPricing.jsx";
import { accentHex, getTitleStyle, parseFocalPoint } from "../lib/galleryThemes.js";
import { validatePassword } from "../lib/passwordPolicy.js";
import {
  DEFAULT_ASPECT_RATIO,
  photoAspectRatio,
  photoAspectString,
  photoOrientation,
} from "../lib/photoAspect.js";
import {
  EXPRESS_DOWNLOAD,
  describeBundlePlan,
  downloadOptionsFor,
  expressDownloadTotalCents,
  formatPrice,
  planCreditBundles,
} from "../lib/pricing.js";
import { saveImage } from "../lib/saveImage.js";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const zt = 5e3;
const Bt = {
  kenburns: "animate-[gallery-kenburns_6000ms_ease-out_forwards]",
  slide: "animate-[gallery-slide-in_1000ms_ease-out]",
  blur: "animate-[gallery-blur-in_1400ms_ease-out]",
  pan: "animate-[gallery-pan_6000ms_ease-in-out_forwards]",
};
function Vt({ images: e = [], positions: t = [], effect: n = "fade", alt: r = "", className: i = "" }) {
  let [a, o] = useState(0),
    [s, c] = useState(0),
    l = e.join("|");
  if (
    (useEffect(() => {
      if (e.length < 2) return;
      let t = setInterval(() => {
        o((t) => (t + 1) % e.length);
        c((e) => e + 1);
      }, zt);
      return () => clearInterval(t);
    }, [l]),
    e.length === 0)
  )
    return null;
  let u = a % e.length;
  return (
    <div className={`relative overflow-hidden ${i}`}>
      {e.map((e, i) => {
        let a = i === u,
          o = (a && Bt[n]) || "",
          { x: c, y: l, zoom: d } = parseFocalPoint(t[i]);
        return (
          <img
            key={a ? `${i}-${s}` : i}
            src={e}
            alt={a ? r : ""}
            aria-hidden={!a}
            style={{
              objectPosition: `${c}% ${l}%`,
              transformOrigin: `${c}% ${l}%`,
              transform: "scale(var(--hz, 1))",
              "--hz": d,
            }}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${a ? "opacity-100 z-10" : "opacity-0 z-0"} ${o}`}
          />
        );
      })}
    </div>
  );
}
function Ht({
  gallerySlug: e,
  earlyBirdPriceCents: t,
  standardPriceCents: n,
  onSuccess: r,
  initialEmail: i = "",
  className: a = "",
}) {
  let [o, s] = useState(i),
    [c, l] = useState(false),
    [u, d] = useState(""),
    [f, p] = useState(false);
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 ${a}`}
    >
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#6cc255]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="relative">
        {f ? (
          <div className="text-center py-4">
            <Sparkles className="w-8 h-8 text-[#6cc255] mx-auto mb-3" />
            <p className="text-lg font-bold text-white">You're on the list</p>
            <p className="text-sm text-slate-400 mt-1.5">
              We'll email you when the gallery is live. Buy the full gallery any time before then and it's{" "}
              <span className="text-[#6cc255] font-semibold">{formatPrice(t)}</span>
              {" — it goes up to "}
              {formatPrice(n)}
              {" once it launches."}
            </p>
          </div>
        ) : (
          <>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#6cc255]/10 border border-[#6cc255]/30 text-[#6cc255] text-3xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3 h-3" />
              {" Early Bird"}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {"Get the full gallery for "}
              {formatPrice(t)}
            </h3>
            <p className="text-sm text-slate-400 mt-1.5">
              Register, then buy any time before the gallery launches for{" "}
              <span className="text-[#6cc255] font-semibold">{formatPrice(t)}</span>
              {" instead of"} {formatPrice(n)}. The discount is for buying early, not just signing up — it's
              gone once the gallery goes live.
            </p>
            <form
              onSubmit={async (t) => {
                t.preventDefault();
                let n = o.trim();
                if (n) {
                  l(true);
                  d("");
                  try {
                    await preRegisterForGallery(e, n);
                    p(true);
                    r?.(n);
                  } catch (e) {
                    d(e.message || "Could not save your email");
                  } finally {
                    l(false);
                  }
                }
              }}
              className="mt-5 flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={o}
                  onChange={(e) => s(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={c || !o.trim()}
                className="shrink-0 px-6 py-3 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {c ? "Saving…" : "Unlock Early-Bird Price"}
              </button>
            </form>
            {u && <p className="mt-2.5 text-xs text-red-400">{u}</p>}
            <p className="mt-3 text-2xs text-slate-500">
              No spam — just one email when the gallery goes live.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
function Ut(e) {
  let {
      slug: n,
      title: r,
      bannerImageUrl: i,
      promo: a,
      earlyBirdPriceCents: o,
      standardPriceCents: s,
      description: c,
      includes: l,
      isPreRegistered: u,
      initialEmail: d,
      onSuccess: f,
    } = e,
    p = u !== undefined && u,
    m = d === undefined ? "" : d,
    h = i && (
      <div className="relative h-44 sm:h-52 mb-6 rounded-2xl overflow-hidden border border-slate-800">
        <img src={i} alt={r} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
      </div>
    );
  let v = a?.launch && (
    <p className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full bg-slate-900/70 border border-slate-800 text-2xs text-slate-300">
      <CalendarClock className="w-3.5 h-3.5 text-[#6cc255]" />
      {a.daysUntilLaunch === 0
        ? "Goes live today"
        : `Goes live in ${a.daysUntilLaunch} day${a.daysUntilLaunch === 1 ? "" : "s"}`}
      <span className="text-slate-500">
        {"· "}
        {formatDate(a.launch)}
        {" at "}
        {formatTime(a.launch)}
      </span>
    </p>
  );
  let b = p ? (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center">
      <Sparkles className="w-8 h-8 text-[#6cc255] mx-auto mb-3" />
      <p className="text-lg font-bold text-white">You're on the list</p>
      <p className="text-sm text-slate-400 mt-1.5">
        We'll email you the moment it's live. Buy the full gallery any time before then and it's{" "}
        <span className="text-[#6cc255] font-semibold">{formatPrice(o)}</span>
        {" — it goes up to"} {formatPrice(s)}
        {" once it launches."}
      </p>
    </div>
  ) : (
    <Ht gallerySlug={n} earlyBirdPriceCents={o} standardPriceCents={s} initialEmail={m} onSuccess={f} />
  );
  return (
    <div className="max-w-lg mx-auto py-4">
      {h}
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{r}</h1>
        <p className="text-sm text-slate-400 mt-1.5">Be first in line when it goes live.</p>
        {v}
      </div>
      {b}
      <EarlyBirdIncludes className="mt-4" description={c} includes={l} />
    </div>
  );
}
function Wt(e) {
  let { burst: n, className: r } = e,
    i = r === undefined ? "w-20 h-20 sm:w-24 sm:h-24" : r,
    a = useReducedMotion();
  if (!n) return null;
  let o = a ? 1 : 0.2,
    s = {
      opacity: 0,
      scale: o,
    };
  let c = a
    ? {
        opacity: [0, 1, 0],
      }
    : {
        opacity: [0, 1, 1, 0],
        scale: [0.2, 1.25, 1, 1.05],
        y: [0, 0, 0, -12],
      };
  let l = {
    duration: 0.95,
    times: a ? [0, 0.3, 1] : [0, 0.3, 0.65, 1],
    ease: "easeOut",
  };
  let u = `${i} fill-pink-500 text-pink-500 drop-shadow-[0_6px_24px_rgba(236,72,153,0.55)]`;
  return (
    <motion.span
      key={n}
      aria-hidden="true"
      className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
      initial={s}
      animate={c}
      transition={l}
    >
      <Heart className={u} />
    </motion.span>
  );
}
function Gt(e) {
  let { onSingle: n, onDouble: r, delay: i } = e,
    a = i === undefined ? 280 : i,
    o = useRef(0),
    s = useRef(null),
    c = useRef("mouse"),
    l = () => () => clearTimeout(s.current),
    u = [];
  useEffect(l, u);
  let d = (e) => {
    c.current = e.pointerType || "mouse";
  };
  let f = d;
  return {
    onPointerDown: f,
    onClick: (e) => {
      let t = e.timeStamp,
        i = o.current && t - o.current < a;
      if (!n) {
        o.current = i ? 0 : t;
        i && r(e);
        return;
      }
      let l = c.current === "touch" || c.current === "pen";
      if (e.detail === 0 || !l) {
        n(e);
        return;
      }
      if (i) {
        clearTimeout(s.current);
        o.current = 0;
        r(e);
        return;
      }
      o.current = t;
      clearTimeout(s.current);
      s.current = setTimeout(() => {
        o.current = 0;
        n();
      }, a);
    },
  };
}
const Kt = [0.22, 1, 0.36, 1];
function qt(e) {
  return document.querySelector(`[data-photo-tile="${CSS.escape(String(e))}"]`);
}
function Jt(e, t) {
  let n = t.getBoundingClientRect();
  return `translate(${e.left + e.width / 2 - (n.left + n.width / 2)}px, ${e.top + e.height / 2 - (n.top + n.height / 2)}px) scale(${e.width / n.width}, ${e.height / n.height})`;
}
function Yt(e) {
  return e.bottom > 0 && e.top < window.innerHeight && e.width > 0;
}
function Xt({
  photo: e,
  ratio: t,
  zoomFromTile: n,
  direction: r,
  obscured: i,
  renderOverlay: a,
  onLike: o,
  boxRef: s,
}) {
  let c = useReducedMotion(),
    l = useRef(null),
    [u, d] = useState(0),
    f = Gt({
      onDouble: () => {
        o?.(e) && d((e) => e + 1);
      },
    });
  return (
    useLayoutEffect(() => {
      if (!n || c || !l.current) return;
      let t = qt(e.id)?.getBoundingClientRect();
      !t ||
        !Yt(t) ||
        animate(
          l.current,
          {
            transform: [Jt(t, l.current), "translate(0px, 0px) scale(1, 1)"],
          },
          {
            duration: 0.55,
            ease: Kt,
          },
        );
    }, []),
    (
      <motion.div
        custom={r}
        variants={{
          enter: (e) => ({
            opacity: 0,
            x: c ? 0 : e * 80,
          }),
          center: {
            opacity: 1,
            x: 0,
          },
          exit: (e) => ({
            opacity: 0,
            x: c ? 0 : e * -80,
          }),
        }}
        initial={!n && "enter"}
        animate="center"
        exit="exit"
        transition={{
          duration: 0.35,
          ease: Kt,
        }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div
          ref={(e) => {
            e && ((l.current = e), (s.current = e));
          }}
          className="relative pointer-events-auto rounded-lg overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.6)] origin-center"
          style={{
            aspectRatio: `1 / ${t}`,
            width: `min(94vw, calc((100svh - var(--lb-chrome)) / ${t}))`,
          }}
          data-protected=""
          onPointerDown={f.onPointerDown}
          onClick={f.onClick}
        >
          {i ? (
            <div className="absolute inset-0 bg-black" aria-hidden="true" />
          ) : (
            <>
              <FadeInImage
                src={e.preview_url}
                alt={e.filename}
                imgClassName="object-contain"
                draggable="false"
              />
              {a?.(e)}
              <Wt burst={u} className="w-24 h-24 sm:w-32 sm:h-32" />
            </>
          )}
        </div>
      </motion.div>
    )
  );
}
function Zt(e) {
  let {
      photos: n,
      photo: r,
      getRatio: i,
      onNavigate: a,
      onClose: o,
      obscured: s,
      keyboardEnabled: c,
      renderOverlay: l,
      onLike: u,
      renderFooter: d,
    } = e,
    f = s !== undefined && s,
    p = c === undefined || c,
    m = useReducedMotion(),
    [h] = useState(r.id),
    [g, _] = useState(0),
    [v, y] = useState(false),
    b = useRef(null),
    x = useRef(null),
    S = (e) => e.id === r.id;
  let C = n.findIndex(S),
    w = C > 0,
    T = C >= 0 && C < n.length - 1,
    ee = (e) => {
      let t = n[C + e];
      !t || v || (_(e), a(t));
    };
  let E = ee,
    te = async () => {
      if (v) return;
      y(true);
      let e = b.current,
        t = qt(r.id)?.getBoundingClientRect();
      e &&
        t &&
        Yt(t) &&
        !m &&
        (await animate(
          e,
          {
            transform: Jt(t, e),
          },
          {
            duration: 0.45,
            ease: Kt,
          },
        ));
      o();
    };
  let O = te,
    k = () => {
      if (!p) return;
      let e = (e) => {
        e.key === "ArrowLeft" ? E(-1) : e.key === "ArrowRight" ? E(1) : e.key === "Escape" && O();
      };
      return (window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e));
    },
    j = [p, E, O];
  useEffect(k, j);
  let M = () => {
      let e = document.activeElement,
        t = document.documentElement.style.overflow;
      return (
        (document.documentElement.style.overflow = "hidden"),
        x.current?.focus(),
        () => {
          document.documentElement.style.overflow = t;
          e?.focus?.({
            preventScroll: true,
          });
        }
      );
    },
    N = [];
  useEffect(M, N);
  let P = () => {
      [n[C - 1], n[C + 1]].forEach(Qt);
    },
    F = [n, C];
  useEffect(P, F);
  let ne = `Photo ${C + 1} of ${n.length}: ${r.filename}`,
    re = {
      opacity: 0,
    };
  let ie = +!v,
    ae = {
      opacity: ie,
    };
  let se = v ? 0.4 : 0.35,
    I = {
      duration: se,
    };
  let ce = {
    opacity: 0,
    y: -12,
  };
  let R = +!v,
    z = {
      opacity: R,
      y: 0,
    };
  let B = v ? 0 : 0.15,
    V = {
      duration: 0.3,
      delay: B,
    };
  let H = String(C + 1),
    U = H.padStart(2, "0");
  let le = String(n.length),
    ue = le.padStart(2, "0");
  let me = !m && "x",
    he = {
      left: 0,
      right: 0,
    };
  let _e = (e, t) => {
    E(1);
  };
  let ve = (e) => {
    e.target === e.currentTarget && O();
  };
  let ye = r.id,
    be = i(r);
  let Se = r.id === h && g === 0;
  let Te = () => E(-1);
  let Ee = !w;
  let ke = () => E(1);
  let Ae = !T;
  let Ne = {
    opacity: 0,
    y: 16,
  };
  let Pe = +!v,
    Fe = {
      opacity: Pe,
      y: 0,
    };
  let Ie = v ? 0 : 0.2,
    Le = {
      duration: 0.3,
      delay: Ie,
    };
  let Re = d?.(r);
  return (
    <div
      ref={x}
      role="dialog"
      aria-modal="true"
      aria-label={ne}
      tabIndex={-1}
      className="fixed inset-0 z-50 outline-none [--lb-chrome:12rem] sm:[--lb-chrome:11rem]"
    >
      <motion.div
        className="absolute inset-0 bg-ink/95 backdrop-blur-md"
        initial={re}
        animate={ae}
        transition={I}
        onClick={O}
      />
      <motion.div
        className="absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-4 px-4 sm:px-6 h-16 pointer-events-none"
        initial={ce}
        animate={z}
        transition={V}
      >
        <span className="font-varsity text-xs sm:text-sm tracking-[0.25em] text-cream/70">
          <span className="text-(--gallery-accent)">{U}</span>
          {" / "}
          {ue}
        </span>
        <button
          type="button"
          onClick={O}
          className="pointer-events-auto flex items-center justify-center min-w-11 min-h-11 rounded-full border border-cream/15 touch-manipulation bg-ink/60 text-cream hover:text-(--gallery-accent) hover:border-(--gallery-accent) transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </motion.div>
      <motion.div
        className="absolute inset-x-0 top-16 bottom-[calc(var(--lb-chrome)-4rem)] z-10"
        drag={me}
        dragConstraints={he}
        dragElastic={0.35}
        onDragEnd={_e}
        onClick={ve}
      >
        <AnimatePresence initial={false} custom={g} mode="popLayout">
          <Xt
            key={ye}
            photo={r}
            ratio={be}
            zoomFromTile={Se}
            direction={g}
            obscured={f}
            renderOverlay={l}
            onLike={u}
            boxRef={b}
          />
        </AnimatePresence>
      </motion.div>
      <button
        type="button"
        onClick={Te}
        disabled={Ee}
        aria-label="Previous photo"
        className="absolute top-1/2 -translate-y-1/2 z-20 hidden sm:flex items-center justify-center w-12 h-12 rounded-full border border-cream/15 bg-ink/60 backdrop-blur text-cream hover:bg-(--gallery-accent) hover:border-(--gallery-accent) hover:text-ink transition-colors cursor-pointer disabled:opacity-0 disabled:pointer-events-none left-4 lg:left-8"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={ke}
        disabled={Ae}
        aria-label="Next photo"
        className="absolute top-1/2 -translate-y-1/2 z-20 hidden sm:flex items-center justify-center w-12 h-12 rounded-full border border-cream/15 bg-ink/60 backdrop-blur text-cream hover:bg-(--gallery-accent) hover:border-(--gallery-accent) hover:text-ink transition-colors cursor-pointer disabled:opacity-0 disabled:pointer-events-none right-4 lg:right-8"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
      <motion.div
        className="absolute bottom-0 inset-x-0 z-20 px-4 sm:px-8 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-linear-to-t from-ink via-ink/85 to-transparent"
        initial={Ne}
        animate={Fe}
        transition={Le}
      >
        <div className="max-w-6xl mx-auto">{Re}</div>
      </motion.div>
    </div>
  );
}
function Qt(e) {
  e?.preview_url && (new Image().src = e.preview_url);
}
function $t(e) {
  let t = Number(e?.width),
    n = Number(e?.height);
  return t > 0 && n > 0 ? n / t : photoOrientation(e) === "portrait" ? 4 / 3 : 3 / 4;
}
function en(e) {
  let t = Number(e?.width),
    n = Number(e?.height);
  return t > 0 && n > 0
    ? {
        width: t,
        height: n,
      }
    : {};
}
function Ctn_(e) {
  let {
      photo: n,
      eventLabel: r,
      dateLabel: i,
      onView: a,
      onLike: o,
      onDownload: s,
      downloadBusy: c,
      showFavorite: l,
      isFavorite: u,
      onToggleFavorite: d,
      selectionMode: f,
      selected: p,
      onToggleSelect: m,
      cardBorder: h,
      accentBorder: g,
      watermark: _,
      viewer: v,
      obscured: y,
    } = e,
    b = h === undefined ? "border" : h,
    x = g !== undefined && g,
    S = _ === undefined ? null : _,
    C = v === undefined ? null : v,
    w = y !== undefined && y,
    T = x ? "border-(--gallery-accent)" : "border-slate-800",
    [ee, E] = useState(false),
    D = {
      onPointerDown: (e) => {
        e.pointerType !== "mouse" && E(true);
      },
      onPointerUp: () => E(false),
      onPointerCancel: () => E(false),
      onPointerLeave: () => E(false),
    };
  let te = D,
    [O, k] = useState(0),
    A = () => {
      o() && k(nn);
    };
  let j = {
    onSingle: a,
    onDouble: A,
  };
  let M = Gt(j),
    N = n.player_number ? `#${n.player_number}` : null,
    P = [n.player_name, N].filter(Boolean);
  let F = P.join(" "),
    ne = `relative group mb-1.5 sm:mb-3 break-inside-avoid overflow-hidden rounded-md sm:rounded-lg ${b} ${T} bg-slate-900/40 transition-[border-color,box-shadow] duration-300 hover:border-(--gallery-accent)/70 hover:shadow-[0_18px_50px_rgba(0,0,0,0.55)] data-pressed:border-(--gallery-accent)/70 ${p ? "ring-2 ring-(--gallery-accent) ring-offset-2 ring-offset-ink" : ""}`,
    re = ee || undefined,
    ie = f ? undefined : M.onPointerDown,
    oe = f ? m : M.onClick,
    se = f ? `Select ${n.filename}` : `View ${n.filename}`,
    I = w ? (
      <div
        className="block w-full bg-slate-900"
        style={{
          aspectRatio: photoAspectString(n) || photoAspectRatio(n),
        }}
        aria-hidden="true"
      />
    ) : (
      <>
        <FadeInImage
          fill={false}
          src={n.preview_url}
          alt={n.filename}
          loading="lazy"
          decoding="async"
          draggable="false"
          {...en(n)}
          imgClassName="group-hover:scale-105 group-data-pressed:scale-105"
        />
        {S && <WatermarkOverlay settings={S} viewer={C} />}
      </>
    );
  let R = F && <p className="font-varsity text-xs sm:text-sm text-cream truncate">{F}</p>;
  let z = i && (
    <span className="text-(--gallery-accent)">
      {" · "}
      {i}
    </span>
  );
  let U = f && (
    <span
      className={`absolute top-2 left-2 z-10 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${p ? "bg-(--gallery-accent) border-(--gallery-accent)" : "bg-slate-950/70 border-slate-400"}`}
    >
      {p && <Check className="w-4 h-4 text-slate-950" />}
    </span>
  );
  let G = !f && (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          s();
        }}
        disabled={c}
        aria-label="Download photo"
        title="Download"
        className="absolute top-1.5 right-1.5 z-10 flex items-center justify-center min-w-11 min-h-11 pointer-fine:min-w-9 pointer-fine:min-h-9 rounded-full bg-slate-950/80 backdrop-blur text-slate-200 pointer-coarse:hidden pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus:opacity-100 transition-opacity hover:text-(--gallery-accent) disabled:opacity-60 cursor-pointer touch-manipulation"
      >
        <Download className="w-4 h-4 pointer-fine:w-3.5 pointer-fine:h-3.5" />
      </button>
      {l && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            d();
          }}
          aria-label={u ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={u}
          title={u ? "Liked" : "Like"}
          className={`absolute top-2 left-2 z-10 flex items-center justify-center w-11 h-11 pointer-fine:w-10 pointer-fine:h-10 rounded-full transition-[opacity,transform,background-color] duration-300 cursor-pointer touch-manipulation ${u ? "bg-pink-500 text-white opacity-100 scale-100 ring-2 ring-white/80 shadow-[0_0_20px_rgba(236,72,153,0.65)]" : "bg-slate-950/80 backdrop-blur text-slate-100 hover:text-pink-400 pointer-coarse:hidden pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus:opacity-100"}`}
        >
          <Heart className={`w-5 h-5 ${u ? "fill-current" : ""}`} />
        </button>
      )}
    </>
  );
  return (
    <div className={ne} data-protected="" data-photo-tile={n.id} data-pressed={re} {...te}>
      <button
        type="button"
        onPointerDown={ie}
        onClick={oe}
        aria-label={se}
        className="relative block w-full min-h-11 text-left cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--gallery-accent)"
      >
        {I}
        <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/15 via-45% to-transparent opacity-0 group-hover:opacity-100 group-data-pressed:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-data-pressed:translate-y-0 group-data-pressed:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 transition-[opacity,translate] duration-300 ease-out">
          <span
            className="block h-0.5 w-8 bg-(--gallery-accent) mb-2 origin-left scale-x-0 group-hover:scale-x-100 group-data-pressed:scale-x-100 transition-transform duration-500 delay-100"
            aria-hidden="true"
          />
          {R}
          <p className="text-2xs sm:text-xs text-cream/75 truncate">
            {r}
            {z}
          </p>
        </div>
        <Wt burst={O} className="w-16 h-16 sm:w-20 sm:h-20" />
        {U}
      </button>
      {G}
    </div>
  );
}
function nn(e) {
  return e + 1;
}
function GalleryDetail() {
  let { slug: e } = useParams(),
    [n] = useSearchParams(),
    { user: a, profile: o, supabase: s } = useAuth(),
    [c, l] = useState(null);
  useSEO({
    title: c?.title ? `${c.title} Gallery` : "Gallery",
    description: c?.title
      ? `View and download photos from ${c.title}, shot by EditGenlx in West Bend, WI.`
      : undefined,
    path: `/galleries/${e}`,
    noindex: !!c?.locked,
    jsonLd: c?.title
      ? breadcrumbJsonLd([
          {
            name: "Home",
            path: "/",
          },
          {
            name: "Galleries",
            path: "/galleries",
          },
          {
            name: c.title,
            path: `/galleries/${e}`,
          },
        ])
      : null,
  });
  let [u, d] = useState(true),
    [f, p] = useState(""),
    [m, h] = useState(false),
    [g, _] = useState(""),
    [v, y] = useState(false),
    [b, x] = useState(false),
    [S, C] = useState(""),
    [w, T] = useState(""),
    [ee, E] = useState(false),
    [D, te] = useState(() => {
      try {
        return sessionStorage.getItem(`gallery-vp:${e}`) || "";
      } catch {
        return "";
      }
    }),
    [O, k] = useState(""),
    [A, j] = useState(""),
    [M, N] = useState(false),
    [P, ae] = useState(false),
    [oe, R] = useState(""),
    [G, K] = useState(false),
    [fe, ge] = useState(null),
    [q, Le] = useState(false),
    [J, Y] = useState(""),
    [Je, et] = useState(new Set()),
    [tt, nt] = useState(false),
    [rt, it] = useState(new Set()),
    [at, ot] = useState(false),
    [st, ct] = useState(0),
    [lt, ut] = useState(() => n.get("user") || ""),
    dt = lt || a?.email || "",
    [X, ft] = useState(null),
    [pt, mt] = useState(false),
    [ht, gt] = useState("All"),
    Z = useCheckout(),
    [_t, vt] = useState("Checkout"),
    [yt, bt] = useState(false),
    [xt, St] = useState(new Set()),
    Ct = useMemo(() => [...rt].filter((e) => !xt.has(e)), [rt, xt]),
    wt = rt.size - Ct.length;
  // A gallery with its own pricing sells photos at a flat rate instead of in bundles;
  // the server charges the same way.
  let flatPhotoCents = X?.hasCustomPricing ? X.individualPhotoCents : null,
    selectionPlan = useMemo(() => planCreditBundles(Ct.length), [Ct.length]),
    selectionCents = flatPhotoCents == null ? selectionPlan.totalCents : flatPhotoCents * Ct.length,
    expressTerms = useMemo(
    () =>
      downloadOptionsFor({
        signedIn: !!a,
        photoCount: Math.max(Ct.length, 1),
      }),
    [a, Ct.length],
  ),
    singlePhotoCents = flatPhotoCents ?? planCreditBundles(1).totalCents,
    buyPhotos = async (ids) => {
      if (!ids.length) return;
      Y("");
      const cents = flatPhotoCents == null ? planCreditBundles(ids.length).totalCents : flatPhotoCents * ids.length;
      vt(`${ids.length} photo${ids.length === 1 ? "" : "s"} · ${formatPrice(cents)}`);
      await Z.start({ photoIds: ids, galleryId: c?.id, returnPath: `/galleries/${e}` }, { key: "photos" });
    },
    buyExpress = async (ids) => {
      if (!ids.length) return;
      Y("");
      vt(
        `${ids.length} photo${ids.length === 1 ? "" : "s"} · ${expressTerms.windowHours}-hour download · ${formatPrice(expressDownloadTotalCents(ids.length))}`,
      );
      await Z.start(
        { photoIds: ids, express: true, galleryId: c?.id, returnPath: `/galleries/${e}` },
        { key: "express" },
      );
    },
    // One credit buys one photo permanently, so it joins the owned set straight away.
    spendCredit = async (id) => {
      let result = await downloadWithCredit(id);
      ct(result.balance);
      St((t) => new Set([...t, id]));
      return result;
    },
    creditOne = async (photo) => {
      Le(true);
      Y("");
      try {
        let { downloadUrl, filename } = await spendCredit(photo.id);
        bt(false);
        await saveImage(downloadUrl, filename || photo.filename);
      } catch (err) {
        Y(err.message || "Could not spend a credit");
      } finally {
        Le(false);
      }
    },
    // Credits go only on photos not owned yet; the ZIP has everything selected.
    creditSelection = async () => {
      let ids = [...rt];
      if (!Ct.length || Ct.length > st) return;
      ot(true);
      Y("");
      try {
        for (let id of Ct) await spendCredit(id);
        bt(false);
        let blob = await downloadZip({
          photoIds: ids,
          accessPin: g || undefined,
          guestPassword: G ? oe : undefined,
          zipFilename: c?.title || "gallery",
        });
        let url = URL.createObjectURL(blob),
          link = document.createElement("a");
        link.href = url;
        link.download = `${c?.title || "gallery"}.zip`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        nt(false);
        it(new Set());
      } catch (err) {
        Y(err.message || "Could not spend credits");
      } finally {
        ot(false);
      }
    },
    buyFullGallery = async () => {
      if (!c?.id) return;
      Y("");
      vt(`Full gallery · ${formatPrice(X.fullGallery.priceCents)}`);
      await Z.start(
        { galleryId: c.id, fullGallery: true, email: dt || undefined, returnPath: `/galleries/${e}` },
        { key: "full-gallery" },
      );
    };
  let [Tt, Et] = useState(""),
    [Dt, Ot] = useState(""),
    [kt, At] = useState(""),
    [jt, Mt] = useState(0),
    [Nt, Pt] = useState(false),
    [Ft, Lt] = useState(false),
    [Rt, zt] = useState("");
  useEffect(() => {
    let t = false;
    return (
      (async () => {
        d(true);
        p("");
        try {
          let { gallery: n } = await getGallery(e, {
            viewPassword: D,
          });
          t || l(n);
        } catch (e) {
          t || p(e.message || "Gallery not found");
        } finally {
          t || d(false);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [e, D]);
  useEffect(() => {
    let t = false;
    return (
      (async () => {
        if (!a) {
          t || h(false);
          return;
        }
        try {
          let [{ profile: n }, { galleries: r }] = await Promise.all([getMe(), getMyGalleries()]);
          if (t) return;
          let i = (r || []).some((t) => t.slug === e);
          h(!!n?.isAdmin || i);
          ct(n?.download_credits || 0);
        } catch {
          t || h(false);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [a, e]);
  useEffect(() => {
    let e = false;
    return (
      (async () => {
        if (!a || !c?.id) {
          e || et(new Set());
          return;
        }
        try {
          let { photoIds: t } = await getGalleryFavorites(c.id);
          e || et(new Set(t || []));
        } catch {}
      })(),
      () => {
        e = true;
      }
    );
  }, [a, c?.id]);
  useEffect(() => {
    let e = false;
    return (
      (async () => {
        if (!a || !c?.id) {
          e || St(new Set());
          return;
        }
        try {
          let { photoIds: t } = await getOwnedPhotos(c.id);
          e || St(new Set(t || []));
        } catch {}
      })(),
      () => {
        e = true;
      }
    );
  }, [a, c?.id, Z.completed]);
  let Bt = async (e) => {
      if (!a) return;
      let t = Je.has(e.id);
      et((n) => {
        let r = new Set(n);
        return (t ? r.delete(e.id) : r.add(e.id), r);
      });
      try {
        t ? await unfavoritePhoto(e.id) : await favoritePhoto(e.id);
      } catch {
        et((n) => {
          let r = new Set(n);
          return (t ? r.add(e.id) : r.delete(e.id), r);
        });
      }
    },
    [Wt, Gt] = useState(false),
    Kt = useRef(null);
  useEffect(() => () => clearTimeout(Kt.current), []);
  let qt = (e) =>
      a
        ? (Je.has(e.id) || Bt(e), true)
        : (Gt(true), clearTimeout(Kt.current), (Kt.current = setTimeout(() => Gt(false), 3500)), false),
    Jt = async (e) => {
      Le(true);
      Y("");
      bt(false);
      try {
        if (xt.has(e.id)) {
          let { downloadUrl: t, filename: n } = await requestDownload({
            photoId: e.id,
            accessPin: g || undefined,
            guestPassword: G ? oe : undefined,
          });
          await saveImage(t, n || e.filename);
          return;
        }
        let { downloadUrl: t, filename: n } = await requestDownload({
          photoId: e.id,
          accessPin: g || undefined,
          guestPassword: G ? oe : undefined,
        });
        await saveImage(t, n || e.filename);
      } catch (e) {
        e.code === "purchase_required" || e.code === "download_limit_reached"
          ? (bt(true), Y(
              !PAYMENTS_ENABLED && !CREDITS_ENABLED
                ? "Full-resolution downloads for this photo aren't available online right now."
                : e.code === "download_limit_reached"
                  ? `${e.message} You can still unlock this photo with a download credit or buy it outright.`
                  : "This photo needs to be purchased before you can download the full-resolution file.",
            ))
          : Y(e.message || "Download not authorized");
      } finally {
        Le(false);
      }
    },
    Yt = (e) => {
      it((t) => {
        let n = new Set(t);
        return (n.has(e) ? n.delete(e) : n.add(e), n);
      });
    },
    Xt = async (t) => {
      let n = t.trim();
      if (!n) {
        Y("Enter the PIN provided with your gallery.");
        return;
      }
      if ((Y(""), !a)) {
        y(true);
        return;
      }
      x(true);
      try {
        let { gallery: t } = await claimGallery(e, n);
        l(t);
        y(true);
        _("");
      } catch (e) {
        Y(e.message || "Could not claim this gallery.");
      } finally {
        x(false);
      }
    },
    Qt = async (t) => {
      t.preventDefault();
      let n = O.trim();
      if (!n) {
        j("Enter the viewing password for this gallery.");
        return;
      }
      N(true);
      j("");
      try {
        let { gallery: t } = await getGallery(e, {
          viewPassword: n,
        });
        if (t?.locked) {
          j("That password is not right for this gallery.");
          return;
        }
        l(t);
        te(n);
        k("");
        try {
          sessionStorage.setItem(`gallery-vp:${e}`, n);
        } catch {}
      } catch (e) {
        j(e.message || "Could not unlock this gallery.");
      } finally {
        N(false);
      }
    },
    en = (e) => {
      e.preventDefault();
      Xt(g);
    },
    nn = async (t) => {
      if ((t.preventDefault(), !g.trim())) {
        Y("Enter the PIN provided with your gallery.");
        return;
      }
      if (!S.trim()) {
        Y("Enter your email address.");
        return;
      }
      let n = validatePassword(w);
      if (n) {
        Y(n);
        return;
      }
      Y("");
      x(true);
      try {
        let { gallery: t, session: n } = await claimGalleryWithPassword(e, {
          pin: g.trim(),
          email: S.trim(),
          password: w,
        });
        n && (await s.auth.setSession(n));
        l(t);
        y(true);
        _("");
        T("");
      } catch (e) {
        Y(e.message || "Could not claim this gallery.");
      } finally {
        x(false);
      }
    };
  useEffect(() => {
    if (!c || c.claim_status !== "available") return;
    let e = n.get("pin");
    e &&
      (async () => {
        _(e);
        await Xt(e);
      })();
  }, [c?.id, c?.claim_status]);
  useEffect(() => {
    if (!e) return;
    let t = false;
    return (
      (async () => {
        try {
          let n = await getGalleryPricing(e, dt || undefined);
          t || ft(n);
        } catch {
        } finally {
          t || mt(true);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [e, dt]);
  useEffect(() => {
    if (!c || c.claim_status !== "claimed" || !m) return;
    let e = `editgenlx:seenClaimedBanner:${c.id}`,
      t;
    return (
      (async () => {
        window.localStorage.getItem(e) ||
          (E(true), window.localStorage.setItem(e, "1"), (t = setTimeout(() => E(false), 5e3)));
      })(),
      () => clearTimeout(t)
    );
  }, [c?.id, c?.claim_status, m]);
  let rn = (e) => {
      if ((e.preventDefault(), !oe.trim())) {
        Y("Enter the guest password.");
        return;
      }
      Y("");
      K(true);
    },
    an = async (e) => {
      if ((e.preventDefault(), !kt.trim())) {
        zt("Please enter a message.");
        return;
      }
      Pt(true);
      zt("");
      try {
        await submitGalleryFeedback(c.id, {
          name: Tt || undefined,
          email: Dt || undefined,
          message: kt.trim(),
          rating: jt || undefined,
        });
        Lt(true);
        At("");
        Mt(0);
      } catch (e) {
        zt(e.message || "Could not submit feedback");
      } finally {
        Pt(false);
      }
    },
    on = !!o?.isAdmin,
    sn = !on && (m || (!!a?.email && c?.claimed_by_email?.toLowerCase() === a.email.toLowerCase())),
    cn = on || sn,
    ln = !!c?.watermark_enabled || !!c?.capture_guard_enabled,
    un = shouldShowWatermark(c, {
      isOwner: sn,
      isAdmin: on,
    }),
    dn = !!c?.capture_guard_enabled && !cn,
    fn = (!!c?.watermark_enabled && !un) || (!!c?.capture_guard_enabled && !dn),
    pn = cn && ln && fn,
    mn = cn && ln && P,
    hn = (mn ? c?.watermark_enabled : un) ? resolveWatermark(c) : null,
    gn = a
      ? {
          username: o?.username,
          email: a.email,
        }
      : null,
    _n = useCaptureGuard(!!c?.capture_guard_enabled && (dn || mn)),
    vn = useMemo(
      () =>
        earlyBirdWindow(
          X?.hasCustomPricing
            ? {
                enabled: true,
                launch_date: X.launchDate,
                standard_price_window_days: X.standardPriceWindowDays,
              }
            : null,
        ),
      [X],
    ),
    yn = vn.phase === "pre_launch",
    bn = yn && !cn,
    xn = useMemo(() => {
      let e = [];
      for (let t of c?.photos || []) for (let n of t.tags || []) e.includes(n) || e.push(n);
      return e;
    }, [c]),
    Sn = useMemo(() => {
      let e = c?.photos || [];
      return ht === "All" ? e : e.filter((e) => (e.tags || []).includes(ht));
    }, [c, ht]),
    Cn = c?.hero_photo_urls?.length
      ? c.hero_photo_urls
      : [c?.hero_photo_url || c?.cover_preview_url].filter(Boolean),
    wn = (c?.hero_photo_urls?.length && c?.hero_photo_positions) || [],
    Tn = Cn.length > 0,
    En = getTitleStyle(c?.design_preset),
    Dn = accentHex(c?.design_palette),
    On = c?.team_name || c?.title || "",
    kn = c?.session_date ? formatDate(c.session_date) : "";
  return (
    <section
      className="touch-page relative w-full min-h-screen px-4 sm:px-6 lg:px-10 pt-18 pb-16 sm:pt-28 sm:pb-24 text-slate-100"
      style={{
        "--gallery-accent": Dn,
      }}
    >
      {c?.title && !c.locked && <BackgroundWords text={c.title} />}
      <div className="relative max-w-[112.5rem] mx-auto">
        <nav aria-label="Breadcrumb" className="mb-3 sm:mb-6 flex items-center gap-3 min-w-0">
          <MagneticLink
            to="/galleries"
            field={24}
            className="group/back min-h-11 px-4 py-2 rounded-full border touch-manipulation border-cream/15 bg-ink/60 backdrop-blur text-xs font-bold uppercase tracking-[0.16em] text-cream hover:border-accent hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover/back:-translate-x-0.5" />
            {" All Galleries"}
          </MagneticLink>
          {c?.title && !c.locked && (
            <>
              <span className="text-cream/30" aria-hidden="true">
                /
              </span>
              <span className="font-varsity text-xs sm:text-sm text-cream/70 truncate" aria-current="page">
                {c.title}
              </span>
            </>
          )}
        </nav>
        {u && <GalleryDetailSkeleton />}
        {!u && f && (
          <div className="py-24 text-center">
            <p className="text-red-400 text-sm">{f}</p>
          </div>
        )}
        {!u && c?.locked && (
          <div className="py-16 sm:py-24 flex justify-center">
            <div className="w-full max-w-sm text-center p-6 sm:p-8 bg-slate-900/50 border border-slate-800 rounded-2xl">
              <span className="inline-flex w-12 h-12 rounded-full bg-accent/10 items-center justify-center mb-4">
                <Lock className="w-5 h-5 text-accent" />
              </span>
              <h1 className="text-xl font-extrabold text-white mb-1">This gallery is private</h1>
              <p className="text-xs text-slate-400 mb-5">
                Enter the viewing password your photographer sent you.
              </p>
              <form onSubmit={Qt} className="space-y-3">
                <input
                  type="password"
                  autoFocus
                  value={O}
                  onChange={(e) => {
                    k(e.target.value);
                    j("");
                  }}
                  placeholder="Viewing password"
                  autoComplete="current-password"
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-accent"
                />
                {A && <p className="text-xs text-red-400">{A}</p>}
                <button
                  type="submit"
                  disabled={M}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-accent text-slate-950 text-xs font-bold rounded-lg cursor-pointer hover:bg-[#7ad362] disabled:opacity-60"
                >
                  {M && <LoaderCircle className="w-3.5 h-3.5 animate-spin" />}
                  {M ? "Checking…" : "Open Gallery"}
                </button>
              </form>
              <p className="mt-4 text-2xs text-slate-500">
                If this is your gallery,{" "}
                <Link to={loginPath(`/galleries/${e}`)} className="text-accent underline underline-offset-2">
                  sign in
                </Link>{" "}
                and you won't be asked again.
              </p>
            </div>
          </div>
        )}
        {!u && c && !c.locked && !pt && <GalleryDetailSkeleton />}
        {!u && c && !c.locked && pt && bn && (
          <Ut
            key={dt || "guest"}
            slug={e}
            title={c.title}
            bannerImageUrl={X.bannerImageUrl}
            promo={vn}
            earlyBirdPriceCents={X.earlyBirdPriceCents}
            standardPriceCents={X.standardPriceCents}
            description={X.promoDescription}
            includes={X.promoIncludes}
            isPreRegistered={X.isPreRegistered}
            initialEmail={a?.email || ""}
            onSuccess={(e) => ut(e)}
          />
        )}
        {!u && c && !c.locked && pt && !bn && (
          <>
            {yn && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 text-2xs text-amber-300">
                <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Visitors see the pre-registration page here until this gallery launches on{" "}
                  {formatDate(vn.launch)}
                  {" at "}
                  {formatTime(vn.launch)}. You're seeing the gallery itself because it's yours.
                </span>
              </div>
            )}
            {pn && (
              <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5">
                <span className="flex items-center gap-1.5 text-2xs text-slate-400">
                  <Stamp className="w-3.5 h-3.5 text-accent shrink-0" />
                  {mn
                    ? "Showing this gallery the way a visitor sees it."
                    : `${[!un && c.watermark_enabled && "Watermark", c.capture_guard_enabled && !dn && "screenshot protection"].filter(Boolean).join(" and ")} is on, but hidden from you ${on ? "as an admin" : "because this gallery is yours"}.`}
                </span>
                <button
                  type="button"
                  onClick={() => ae((e) => !e)}
                  className="ml-auto shrink-0 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-3xs font-bold uppercase tracking-wider text-slate-200 hover:border-accent hover:text-accent cursor-pointer transition-colors"
                >
                  {mn ? "Back to my view" : "Preview as a visitor"}
                </button>
              </div>
            )}
            {c.claim_status === "available" && a && (
              <div className="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center bg-slate-900/60 border border-accent/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-slate-300 text-xs shrink-0">
                  <KeyRound className="w-4 h-4 text-accent" />
                  <span>
                    {v
                      ? "Downloads unlocked for this session"
                      : "Enter your gallery PIN to claim this gallery"}
                  </span>
                </div>
                <form onSubmit={en} className="flex flex-1 gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={g}
                    onChange={(e) => {
                      _(e.target.value);
                      y(false);
                    }}
                    placeholder="6-digit PIN"
                    className="flex-1 sm:flex-none sm:w-40 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm tracking-widest text-slate-100 focus:outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    disabled={b}
                    className="px-4 py-2 bg-accent text-slate-950 text-xs font-bold rounded-lg cursor-pointer hover:bg-[#7ad362] disabled:opacity-60 whitespace-nowrap"
                  >
                    {b ? "Checking…" : "Claim Gallery"}
                  </button>
                </form>
              </div>
            )}
            {c.claim_status === "available" && !a && (
              <div className="mb-4 bg-slate-900/60 border border-accent/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-slate-300 text-xs mb-3">
                  <KeyRound className="w-4 h-4 text-accent" />
                  <span>
                    {v
                      ? "Downloads unlocked for this session"
                      : "Claim your gallery: enter your PIN and set a password to keep access on any device"}
                  </span>
                </div>
                <form onSubmit={nn} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={g}
                    onChange={(e) => {
                      _(e.target.value);
                      y(false);
                    }}
                    placeholder="6-digit PIN"
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm tracking-widest text-slate-100 focus:outline-none focus:border-accent"
                  />
                  <input
                    type="email"
                    value={S}
                    onChange={(e) => C(e.target.value)}
                    placeholder="Your email"
                    className="min-h-11 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-accent"
                  />
                  <div>
                    <input
                      type="password"
                      value={w}
                      onChange={(e) => T(e.target.value)}
                      placeholder="Set a password"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-accent"
                    />
                    <p className="mt-1 text-2xs text-slate-500">
                      At least 8 characters, with an uppercase letter, a number, and a special character.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={b}
                    className="px-4 py-2 bg-accent text-slate-950 text-xs font-bold rounded-lg cursor-pointer hover:bg-[#7ad362] disabled:opacity-60 whitespace-nowrap"
                  >
                    {b ? "Claiming…" : "Claim My Gallery"}
                  </button>
                </form>
                <div className="flex items-center justify-between mt-2.5">
                  <button
                    type="button"
                    onClick={() => Xt(g)}
                    className="text-2xs text-slate-500 hover:text-slate-300 underline cursor-pointer"
                  >
                    Just unlock downloads for now, without an account
                  </button>
                  <Link
                    to={loginPath(`/galleries/${e}`)}
                    className="text-2xs text-slate-500 hover:text-slate-300 underline"
                  >
                    Already claimed a gallery before? Log in
                  </Link>
                </div>
              </div>
            )}
            {c.claim_status === "claimed" && m && ee && (
              <div className="mb-4 inline-flex items-center gap-2 text-xs text-accent bg-accent/10 border border-accent/30 rounded-lg px-3 py-2">
                <CircleCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {a?.email && c.claimed_by_email?.toLowerCase() === a.email.toLowerCase()
                    ? "This gallery is linked to your account. Downloads are unlocked."
                    : `Claimed by ${clientLabel({
                        username: c.claimed_by_username,
                        email: c.claimed_by_email,
                      })}. You have admin access.`}
                </span>
                <button
                  type="button"
                  onClick={() => E(false)}
                  aria-label="Dismiss"
                  className="ml-1 text-accent/70 hover:text-accent cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {c.guest_access_enabled && !G && (
              <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:items-center bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center gap-2 text-slate-300 text-xs shrink-0">
                  <UserCheck className="w-4 h-4 text-accent" />
                  <span>Guest access is available, no account needed</span>
                </div>
                <form onSubmit={rn} className="flex flex-1 gap-2">
                  <input
                    type="password"
                    value={oe}
                    onChange={(e) => R(e.target.value)}
                    placeholder="Guest password"
                    className="flex-1 sm:flex-none sm:w-40 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold rounded-lg cursor-pointer hover:border-accent whitespace-nowrap"
                  >
                    Continue as Guest
                  </button>
                </form>
              </div>
            )}
            {G && (
              <div className="mb-6 inline-flex items-center gap-2 text-xs text-accent bg-accent/10 border border-accent/30 rounded-lg px-3 py-2">
                <CircleCheck className="w-3.5 h-3.5" />
                {" Guest access unlocked. Downloads are enabled for this session."}
              </div>
            )}
            {Tn ? (
              <div
                className={`mb-4 sm:mb-6 relative h-80 sm:h-136 overflow-hidden border border-slate-800 ${En.cardRadius}`}
              >
                <Vt
                  images={Cn}
                  positions={wn}
                  effect={c.hero_effect || "fade"}
                  alt={c.title}
                  className="absolute inset-0 w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent" />
                {m && (
                  <Link
                    to={`/galleries/${e}/settings`}
                    title="Gallery settings"
                    aria-label="Gallery settings"
                    className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-slate-950/60 backdrop-blur-sm text-slate-200 hover:text-(--gallery-accent) transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("gallery-photo-grid")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    })
                  }
                  className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-10 text-left cursor-pointer group touch-manipulation"
                >
                  <h1 className={`${En.title} text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]`}>
                    {c.title}
                  </h1>
                  {c.session_date && (
                    <p className="text-sm sm:text-base text-white/85 mt-1 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                      {formatDate(c.session_date, {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1 mt-3 text-xs font-bold text-white/75 group-hover:text-white transition-colors">
                    {"View Gallery "}
                    <ChevronDown className="w-4 h-4 animate-bounce" />
                  </span>
                </button>
              </div>
            ) : (
              <div className="mb-8 flex items-center gap-2">
                <h1 className={`${En.title} mb-2`}>{c.title}</h1>
                {m && (
                  <Link
                    to={`/galleries/${e}/settings`}
                    title="Gallery settings"
                    aria-label="Gallery settings"
                    className="mb-2 p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-(--gallery-accent) hover:border-(--gallery-accent)/50 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                  </Link>
                )}
              </div>
            )}
            <div className="mb-6 sm:mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 sm:gap-6">
              <div>
                <p className="text-base sm:text-sm text-slate-300 sm:text-slate-400 max-w-xl">
                  {c.description || "Event coverage & digital downloads."}
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {[
                    c.gallery_type,
                    c.team_name,
                    c.session_date && formatShortDate(c.session_date),
                    `${(c.photos || []).length} photos`,
                  ]
                    .filter(Boolean)
                    .map((e) => (
                      <span
                        key={e}
                        className="inline-flex items-center px-3 py-1 rounded-sm border border-slate-800 bg-slate-900/60 text-sm sm:text-xs text-slate-300"
                      >
                        {e}
                      </span>
                    ))}
                </div>
              </div>
              {(PAYMENTS_ENABLED || CREDITS_ENABLED) && (c.photos || []).length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    nt((v) => !v);
                    it(new Set());
                  }}
                  className={`self-start inline-flex items-center justify-center gap-2 min-h-12 pointer-fine:min-h-0 px-5 py-2 rounded-md text-base sm:text-xs font-bold cursor-pointer transition-all touch-manipulation ${tt ? "bg-(--gallery-accent) text-slate-950 hover:opacity-90" : "bg-slate-900 border border-slate-700 text-slate-200 hover:border-(--gallery-accent)/50"}`}
                >
                  <ListChecks className="w-5 h-5 sm:w-3.5 sm:h-3.5" />
                  {tt ? "Cancel selection" : "Select photos"}
                </button>
              )}
            </div>
            {(J || Z.error) && (
              <div className="mb-4 text-xs text-red-400 bg-red-950/30 border border-red-900/40 rounded-lg px-3 py-2">
                {J || Z.error}
                {!a && !yt && " Sign in if this gallery was assigned to your account."}
              </div>
            )}
            {X?.hasCustomPricing && (
              <div className="mb-6 space-y-4">
                <EarlyBirdIncludes description={X.promoDescription} includes={X.promoIncludes} />
                {PAYMENTS_ENABLED && X.fullGallery?.available ? (
                  <div className="p-4 sm:p-5 rounded-xl border border-(--gallery-accent)/40 bg-(--gallery-accent)/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">
                        Buy the full gallery — {formatPrice(X.fullGallery.priceCents)}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {X.fullGallery.tier === "early_bird"
                          ? "Your early-bird price is locked in."
                          : `Every photo, full resolution. Or ${formatPrice(X.individualPhotoCents)} each if you'd rather pick favorites.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={buyFullGallery}
                      disabled={Z.isBusy}
                      className="shrink-0 px-5 py-2.5 bg-(--gallery-accent) text-slate-950 text-xs font-bold rounded-lg hover:opacity-90 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    >
                      {Z.busyKey === "full-gallery"
                        ? "Starting…"
                        : `Buy Full Gallery · ${formatPrice(X.fullGallery.priceCents)}`}
                    </button>
                  </div>
                ) : X.isPreRegistered ? (
                  <p className="text-xs text-slate-500">
                    {PAYMENTS_ENABLED
                      ? `Full-gallery pricing isn't available right now. Individual photos are still ${formatPrice(X.individualPhotoCents)} each.`
                      : "Online purchasing is paused right now — check back soon."}
                  </p>
                ) : (
                  <Ht
                    key={a?.email || "guest"}
                    gallerySlug={e}
                    earlyBirdPriceCents={X.earlyBirdPriceCents}
                    standardPriceCents={X.standardPriceCents}
                    initialEmail={a?.email || ""}
                    onSuccess={(e) => ut(e)}
                  />
                )}
              </div>
            )}
            {xn.length > 0 && (
              <div
                className="mb-5 -mx-4 px-4 sm:mx-0 sm:px-0 flex sm:flex-wrap items-center gap-2 overflow-x-auto sm:overflow-visible"
                style={{
                  scrollbarWidth: "none",
                }}
              >
                {["All", ...xn].map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => gt(e)}
                    className={`shrink-0 min-h-11 pointer-fine:min-h-0 px-4 py-2 rounded-full text-sm sm:text-xs font-bold tracking-wide cursor-pointer transition-all touch-manipulation ${ht === e ? "bg-(--gallery-accent) text-slate-950" : "bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-(--gallery-accent) hover:border-(--gallery-accent)/50"}`}
                  >
                    {e}
                  </button>
                ))}
                {ht !== "All" && (
                  <span className="shrink-0 text-sm sm:text-2xs text-slate-500">
                    {Sn.length}
                    {" of "}
                    {c.photos.length}
                    {" photos"}
                  </span>
                )}
              </div>
            )}
            <div
              id="gallery-photo-grid"
              className={`scroll-mt-32 -mx-3 sm:mx-0 columns-2 md:columns-3 lg:columns-4 2xl:columns-5 gap-1.5 sm:gap-3 ${tt ? "pb-32 sm:pb-36" : ""}`}
            >
              {Sn.map((e) => (
                <Ctn_
                  key={e.id}
                  photo={e}
                  eventLabel={On}
                  dateLabel={kn}
                  onView={() => {
                    Y("");
                    bt(false);
                    ge(e);
                  }}
                  onLike={() => qt(e)}
                  onDownload={() => Jt(e)}
                  downloadBusy={q}
                  showFavorite={!!a}
                  isFavorite={Je.has(e.id)}
                  onToggleFavorite={() => Bt(e)}
                  selectionMode={tt}
                  selected={rt.has(e.id)}
                  onToggleSelect={() => Yt(e.id)}
                  cardBorder={En.cardBorder}
                  accentBorder={En.accentBorder}
                  watermark={xt.has(e.id) ? null : hn}
                  viewer={gn}
                  obscured={_n.obscured}
                />
              ))}
            </div>
            {!c.photos?.length && (
              <div className="py-20 text-center text-slate-500 text-sm">This gallery has no photos yet.</div>
            )}
            {c.is_public && c.related_galleries?.length > 0 && (
              <div className="mt-16">
                <h3 className="text-sm font-bold text-white mb-4">
                  {"More from "}
                  {c.team_name}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {c.related_galleries.map((e) => (
                    <Link
                      key={e.id}
                      to={`/galleries/${e.slug}`}
                      className="group relative rounded-lg overflow-hidden border border-slate-800 hover:border-accent/50 transition-colors"
                      style={{
                        aspectRatio: DEFAULT_ASPECT_RATIO,
                      }}
                    >
                      {e.banner_image_url || e.cover_preview_url ? (
                        <img
                          src={e.banner_image_url || e.cover_preview_url}
                          alt={e.title}
                          className="absolute inset-0 w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                          <Camera className="w-5 h-5 text-slate-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                      <p className="absolute bottom-1.5 left-2 right-2 text-2xs font-bold text-white truncate">
                        {e.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-16 p-6 sm:p-8 bg-slate-900/40 border border-slate-800 rounded-2xl max-w-2xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <MessageSquare className="w-4 h-4 text-accent" />
                {" Leave Feedback"}
              </h3>
              {Ft ? (
                <p className="text-sm text-accent">Thanks for your feedback!</p>
              ) : (
                <form onSubmit={an} className="space-y-3">
                  {!a && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={Tt}
                        onChange={(e) => Et(e.target.value)}
                        placeholder="Your name (optional)"
                        className="min-h-11 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-accent"
                      />
                      <input
                        type="email"
                        value={Dt}
                        onChange={(e) => Ot(e.target.value)}
                        placeholder="Email (optional)"
                        className="min-h-11 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-accent"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((e) => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => Mt(e)}
                        aria-label={`${e} star`}
                        className="flex items-center justify-center w-11 h-11 pointer-fine:w-8 pointer-fine:h-8 -mx-1 cursor-pointer touch-manipulation"
                      >
                        <Star
                          className={`w-6 h-6 pointer-fine:w-4 pointer-fine:h-4 ${e <= jt ? "fill-amber-400 text-amber-400" : "text-slate-700"}`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows="3"
                    value={kt}
                    onChange={(e) => At(e.target.value)}
                    placeholder="What did you think of your gallery?"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-accent"
                  />
                  {Rt && <p className="text-xs text-red-400">{Rt}</p>}
                  <button
                    type="submit"
                    disabled={Nt}
                    className="min-h-11 pointer-fine:min-h-0 px-4 py-2 bg-accent text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer touch-manipulation"
                  >
                    {Nt ? "Sending…" : "Send Feedback"}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>
      {tt && rt.size > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] sm:w-auto flex flex-col gap-2 px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl">
          {wt > 0 && (
            <p className="text-2xs text-(--gallery-accent) text-center sm:text-left flex items-center justify-center sm:justify-start gap-1.5">
              <CircleCheck className="w-3.5 h-3.5 shrink-0" />
              {wt === rt.size
                ? `You already own ${wt === 1 ? "this photo" : `all ${wt} of these`} — nothing to pay.`
                : `${wt} of these ${wt === 1 ? "is" : "are"} already yours — not charged again.`}
            </p>
          )}
          {PAYMENTS_ENABLED && !m && a && flatPhotoCents == null && Ct.length > 0 && (
            <p className="text-2xs text-slate-400 text-center sm:text-left">
              Best value: <span className="text-slate-200">{describeBundlePlan(selectionPlan)}</span>
              {selectionPlan.leftover > 0 && (
                <span className="text-(--gallery-accent)">
                  {` · includes ${selectionPlan.leftover} spare download${selectionPlan.leftover === 1 ? "" : "s"}`}
                </span>
              )}
            </p>
          )}
          {PAYMENTS_ENABLED && !m && !a && (
            <p className="text-2xs text-slate-400 text-center sm:text-left">
              {formatPrice(EXPRESS_DOWNLOAD.priceCents)} per photo · {expressTerms.summary} ·{" "}
              <Link to={loginPath(`/galleries/${e}`)} className="text-(--gallery-accent) underline underline-offset-2">
                sign in
              </Link>{" "}
              to buy photos permanently.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="text-xs text-slate-300 whitespace-nowrap mr-auto sm:mr-0">
              {rt.size}
              {" selected"}
            </span>
            {CREDITS_ENABLED && a && Ct.length > 0 && st >= Ct.length && (
              <button
                type="button"
                onClick={creditSelection}
                disabled={at}
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-(--gallery-accent) text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {at ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : <Coins className="w-3.5 h-3.5" />}
                {`Use ${Ct.length} credit${Ct.length === 1 ? "" : "s"}`}
              </button>
            )}
            {CREDITS_ENABLED && a && st > 0 && Ct.length > st && (
              <span className="text-2xs text-slate-400 whitespace-nowrap">
                {`${st} credit${st === 1 ? "" : "s"} left — select ${st} or fewer to use them`}
              </span>
            )}
            {PAYMENTS_ENABLED && a && Ct.length > 0 && (
              <button
                type="button"
                onClick={() => buyPhotos(Ct)}
                disabled={Z.isBusy}
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-slate-800 border border-(--gallery-accent)/60 text-(--gallery-accent) text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {Z.busyKey === "photos" ? (
                  <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ShoppingCart className="w-3.5 h-3.5" />
                )}
                {`Buy ${Ct.length} · ${formatPrice(selectionCents)}`}
              </button>
            )}
            {PAYMENTS_ENABLED && (
              <button
                type="button"
                onClick={() => buyExpress(Ct)}
                disabled={Z.isBusy || Ct.length === 0}
                title={`${formatPrice(EXPRESS_DOWNLOAD.priceCents)} per photo · ${expressTerms.summary}`}
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-slate-800 border border-slate-600 text-slate-200 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap hover:border-(--gallery-accent)/60"
              >
                {Z.busyKey === "express" ? (
                  <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                {`${expressTerms.windowHours}h · ${formatPrice(expressDownloadTotalCents(Ct.length))}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => it(new Set())}
              className="text-xs text-slate-400 hover:text-white cursor-pointer whitespace-nowrap px-2 py-2"
            >
              Clear
            </button>
          </div>
        </div>
      )}
      {fe && (
        <Zt
          photos={Sn}
          photo={fe}
          getRatio={$t}
          onNavigate={(e) => {
            Y("");
            bt(false);
            ge(e);
          }}
          onClose={() => ge(null)}
          obscured={_n.obscured}
          keyboardEnabled={!Z.clientSecret}
          onLike={qt}
          renderOverlay={(e) => (hn && !xt.has(e.id) ? <WatermarkOverlay settings={hn} viewer={gn} /> : null)}
          renderFooter={(e) => (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <p className="font-varsity text-sm sm:text-base text-cream truncate">{e.filename}</p>
                  {a && (
                    <button
                      type="button"
                      onClick={() => Bt(e)}
                      aria-label={Je.has(e.id) ? "Remove from favorites" : "Add to favorites"}
                      aria-pressed={Je.has(e.id)}
                      className="tap-area touch-exempt shrink-0 p-1 -m-1 cursor-pointer touch-manipulation"
                    >
                      <Heart
                        className={`w-5 h-5 transition-colors ${Je.has(e.id) ? "fill-pink-500 text-pink-500" : "text-cream/60 hover:text-pink-400"}`}
                      />
                    </button>
                  )}
                </div>
                <p className="text-xs text-cream/60 mt-0.5 truncate">
                  {[e.player_name, e.team_name || c?.title, c?.session_date && formatDate(c.session_date)]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {(J || Z.error) && (
                  <p className="text-2xs text-red-300 sm:text-right max-w-xs">{J || Z.error}</p>
                )}
                {CREDITS_ENABLED && a && st > 0 && !xt.has(e.id) && (
                  <button
                    type="button"
                    disabled={q}
                    onClick={() => creditOne(e)}
                    className="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 touch-manipulation bg-slate-800 border border-(--gallery-accent)/60 text-(--gallery-accent) text-xs font-bold rounded-full disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    {`Use 1 credit (${st} left)`}
                  </button>
                )}
                {PAYMENTS_ENABLED && yt && (
                  <button
                    type="button"
                    disabled={Z.isBusy}
                    onClick={() => buyPhotos([e.id])}
                    className="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 touch-manipulation bg-slate-800 border border-slate-600 text-slate-100 text-xs font-bold rounded-full disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {Z.isBusy ? (
                      <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ShoppingCart className="w-3.5 h-3.5" />
                    )}
                    {`Buy this photo · ${formatPrice(singlePhotoCents)}`}
                  </button>
                )}
                <button
                  type="button"
                  disabled={q}
                  onClick={() => Jt(e)}
                  className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 touch-manipulation bg-(--gallery-accent) text-slate-950 text-xs font-bold uppercase tracking-wider rounded-full shadow-[0_0_24px_color-mix(in_srgb,var(--gallery-accent)_40%,transparent)] hover:opacity-90 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {q ? (
                    <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  Download High-Res
                </button>
              </div>
            </div>
          )}
        />
      )}
      {Z.clientSecret && !Z.completed && (
        <CheckoutPanel
          clientSecret={Z.clientSecret}
          amountTotal={Z.amountTotal}
          returnUrl={Z.returnUrl}
          purchaseId={Z.purchaseId}
          accessToken={Z.accessToken}
          subtotalCents={Z.subtotalCents}
          discountCents={Z.discountCents}
          discountCode={Z.discountCode}
          title={_t}
          onClose={Z.close}
          onComplete={Z.complete}
        />
      )}
      {_n.obscured && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950 p-6">
          <div className="max-w-sm text-center">
            <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-white mb-1">Photos hidden</p>
            <p className="text-xs text-slate-400">{_n.reason}</p>
          </div>
        </div>
      )}
      {Z.completed && <CheckoutSuccess />}
      {Wt && (
        <div
          role="status"
          className="fixed z-60 left-1/2 -translate-x-1/2 bottom-[max(1.5rem,env(safe-area-inset-bottom))] w-[calc(100%-2rem)] max-w-sm flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-cream/15 bg-ink/95 backdrop-blur shadow-2xl"
        >
          <span className="flex items-center gap-2 text-sm text-cream">
            <Heart className="w-4 h-4 text-pink-500" />
            {" Sign in to like photos"}
          </span>
          <Link
            to={loginPath(`/galleries/${e}`)}
            className="shrink-0 min-h-11 inline-flex items-center px-4 rounded-full bg-accent text-ink text-xs font-bold"
          >
            Sign in
          </Link>
        </div>
      )}
    </section>
  );
}
export default GalleryDetail;
