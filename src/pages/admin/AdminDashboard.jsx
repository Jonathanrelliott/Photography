import imageCompression from "browser-image-compression";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Ban,
  Banknote,
  CalendarClock,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  CircleAlert,
  CircleCheck,
  Coins,
  Copy,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  FingerprintPattern,
  GripVertical,
  HandCoins,
  Hash,
  Images,
  Info,
  KeyRound,
  LifeBuoy,
  LoaderCircle,
  Lock,
  LogIn,
  Mail,
  Megaphone,
  Package,
  Palette,
  PenLine,
  Pencil,
  PencilLine,
  Percent,
  Phone,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Send,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  Stamp,
  Star,
  Tag,
  Tags,
  Ticket,
  TicketPercent,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Undo2,
  Upload,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  WandSparkles,
  Wifi,
  WifiOff,
  X as XIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { GalleryBrowseCard } from "../../components/GalleryBrowseCard.jsx";
import {
  WATERMARK_COLORS,
  WATERMARK_STYLES,
  WatermarkOverlay,
  resolveWatermark,
} from "../../components/WatermarkOverlay.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  API_BASE,
  addPhotos,
  adminAdjustCredits,
  adminBanUser,
  adminConfirmEmail,
  adminResetMfa,
  adminSendPasswordReset,
  adminSetEmail,
  adminSetPassword,
  adminUnbanUser,
  checkSlugAvailable,
  createDiscount,
  createFinanceEntry,
  createGallery,
  deleteBooking,
  deleteDiscount,
  deleteFinanceEntry,
  deleteGallery,
  deletePhoto,
  getAccessToken,
  getFinance,
  getGalleryPhotos,
  getGallerySuggestions,
  getPreRegistrationCount,
  getPricingSettings,
  getUserDetail,
  issueRefund,
  listBookings,
  listDiscounts,
  listGalleries,
  listRefundsConsole,
  notifyGalleryReady,
  recordOfflinePayment,
  refundCredits,
  regenerateGalleryPin,
  reorderPhotos,
  replyToBooking,
  requestPhotoUpload,
  saveFeaturedOrder,
  savePricingSettings,
  searchUsers,
  sendLaunchEmails,
  updateBookingStatus,
  updateDiscount,
  updateFinanceEntry,
  updateGallery,
  updatePhotoSections,
  updateRefundRequest,
  uploadGalleryImage,
  uploadToBucket,
} from "../../lib/api.js";
import { loginPath } from "../../lib/authRedirect.js";
import { formatDate, formatShortDate, formatTime, formatTimeOfDay } from "../../lib/dates.js";
import { clientLabel } from "../../lib/displayName.js";
import { EarlyBirdIncludes, earlyBirdWindow } from "../../lib/galleryEarlyBirdPricing.jsx";
import {
  BannerPhotoPicker,
  CoverPhotoPicker,
  GALLERY_LAYOUTS,
  ShareLinksPanel,
} from "../../lib/galleryLayouts.jsx";
import { ACCENT_COLORS, SLIDESHOW_EFFECTS, TITLE_STYLES } from "../../lib/galleryThemes.js";
import { validatePassword } from "../../lib/passwordPolicy.js";
import { formatPrice } from "../../lib/pricing.js";
import { PackagesPanel } from "./PackagesPanel.jsx";
import {
  OFFLINE_PAYMENT_METHODS,
  REFUND_METHODS,
  REFUND_METHODS_BY_VALUE,
  REFUND_REASONS,
  REFUND_REASONS_BY_CODE,
  REFUND_REQUEST_STATUSES,
  isOfflineMethod,
  paymentMethodOf,
  refundMethodLabel,
  refundReasonLabel,
  refundableCents,
  suggestedRefund,
} from "../../lib/refunds.js";
import { useSEO } from "../../lib/useSEO.js";
const an = [
  {
    title: "Galleries",
    items: [
      {
        key: "dashboard",
        label: "Galleries",
        icon: Images,
      },
      {
        key: "add",
        label: "New gallery",
        icon: Plus,
      },
    ],
  },
  {
    title: "Clients",
    items: [
      {
        key: "bookings",
        label: "Bookings",
        icon: CalendarClock,
      },
      {
        key: "users",
        label: "Help Desk",
        icon: LifeBuoy,
      },
    ],
  },
  {
    title: "Money",
    items: [
      {
        key: "finance",
        label: "Finance",
        icon: DollarSign,
      },
      {
        key: "refunds",
        label: "Refunds",
        icon: Undo2,
      },
      {
        key: "discounts",
        label: "Discounts",
        icon: TicketPercent,
      },
      {
        key: "packages",
        label: "Packages",
        icon: Package,
      },
    ],
  },
];
const on = an.flatMap((e) => e.items).filter((e) => e.key !== "add");
function AdminSidebar(e) {
  let { current: r, onNavigate: i, counts: s } = e,
    c = s === undefined ? {} : s;
  let l = c,
    { user: u } = useAuth(),
    d = useReducedMotion(),
    f = r === "edit" ? "dashboard" : r,
    p = useRef(null),
    m = useRef(null),
    h = () => {
      let e = p.current,
        t = m.current;
      !e ||
        !t ||
        e.scrollTo({
          left: t.offsetLeft - (e.clientWidth - t.offsetWidth) / 2,
          behavior: d ? "auto" : "smooth",
        });
    };
  let g = [f, d];
  useEffect(h, g);
  let _ = on.map((e) => {
    let { key: t, label: n, icon: Cr_ } = e,
      a = f === t;
    return (
      <button
        key={t}
        ref={a ? m : undefined}
        type="button"
        onClick={() => i(t)}
        aria-current={a ? "page" : undefined}
        className={`shrink-0 inline-flex items-center gap-2 min-h-11 px-4 rounded-full text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors touch-manipulation ${a ? "bg-accent text-ink" : "text-cream/70 hover:text-cream hover:bg-cream/5"}`}
      >
        <Cr_ className="w-4 h-4" />
        {n}
      </button>
    );
  });
  let y = () => i("add");
  let b = r === "add" ? "page" : undefined,
    x = `shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full cursor-pointer transition-colors touch-manipulation ${r === "add" ? "bg-accent text-ink" : "bg-cream text-ink hover:bg-accent"}`;
  let E = an.map((e) => (
    <div key={e.title}>
      <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-cream/40">{e.title}</p>
      <ul className="space-y-1">
        {e.items.map((e) => {
          let { key: t, label: n, icon: Cr_ } = e,
            o = f === t,
            s = l[t];
          return (
            <li key={t}>
              <button
                type="button"
                onClick={() => i(t)}
                aria-current={o ? "page" : undefined}
                className={`relative w-full flex items-center gap-3 min-h-11 px-3 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${o ? "text-ink" : "text-cream/70 hover:text-cream hover:bg-cream/5"}`}
              >
                {o && (
                  <motion.span
                    layoutId="admin-nav-active"
                    className="absolute inset-0 rounded-xl bg-accent shadow-[0_0_24px_rgba(108,194,85,0.3)]"
                    transition={
                      d
                        ? {
                            duration: 0,
                          }
                        : {
                            type: "spring",
                            stiffness: 500,
                            damping: 40,
                          }
                    }
                  />
                )}
                <Cr_ className="relative w-4.5 h-4.5 shrink-0" />
                <span className="relative flex-1 text-left">{n}</span>
                {s != null && (
                  <span
                    className={`relative min-w-6 h-6 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${o ? "bg-ink/15" : "bg-cream/10 text-cream/60"}`}
                  >
                    {s}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  ));
  let k = u?.email && (
    <p className="px-3 pt-2 text-xs text-cream/40 truncate" title={u.email}>
      {"Signed in as "}
      {u.email}
    </p>
  );
  return (
    <>
      <div className="lg:hidden sticky top-14 sm:top-16 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-ink/90 backdrop-blur-md border-b border-cream/10">
        <div className="flex items-center gap-2">
          <nav
            ref={p}
            aria-label="Admin sections"
            className="relative flex-1 flex items-center gap-1.5 overflow-x-auto pr-6 scrollbar-none [&::-webkit-scrollbar]:hidden mask-[linear-gradient(to_right,#000_calc(100%-2rem),transparent)]"
          >
            {_}
          </nav>
          <button
            type="button"
            onClick={y}
            aria-label="New gallery"
            title="New gallery"
            aria-current={b}
            className={x}
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
      <aside className="hidden lg:block">
        <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto pt-10 pb-8 pr-1 space-y-7 scrollbar-thin">
          <div className="px-3">
            <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent">EditGenlx</p>
            <p className="font-campus text-3xl text-cream leading-none mt-1.5">Control Panel</p>
          </div>
          <nav aria-label="Admin sections" className="space-y-6">
            {E}
          </nav>
          <div className="pt-5 border-t border-cream/10 space-y-1">
            <Link
              to="/galleries"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 min-h-11 px-3 rounded-xl text-sm font-semibold text-cream/60 hover:text-accent hover:bg-cream/5 transition-colors"
            >
              <ArrowUpRight className="w-4.5 h-4.5" />
              {" Public galleries"}
            </Link>
            {k}
          </div>
        </div>
      </aside>
    </>
  );
}
const cn =
  "w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]";
const ln = "block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1";
function un(e, t = "Never") {
  return e ? new Date(e).toLocaleString() : t;
}
function Cdn_(e) {
  let { label: n, value: r, tone: i } = e,
    a = i === undefined ? "default" : i;
  let s = `text-lg font-extrabold mt-0.5 ${a === "warn" ? "text-amber-400" : "text-white"}`;
  return (
    <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
      <p className="text-3xs font-bold uppercase tracking-wider text-slate-500">{n}</p>
      <p className={s}>{r}</p>
    </div>
  );
}
function Cfn_(e) {
  let { title: n, icon: Cr_, children: i, tone: a } = e,
    o = a === undefined ? "default" : a,
    s = `p-4 sm:p-5 rounded-2xl border ${o === "danger" ? "border-red-900/40 bg-red-950/10" : "border-slate-800 bg-slate-900/40"}`,
    c = `text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-3 ${o === "danger" ? "text-red-300" : "text-slate-200"}`,
    l = Cr_ && <Cr_ className="w-3.5 h-3.5" />;
  return (
    <div className={s}>
      <h3 className={c}>
        {l} {n}
      </h3>
      {i}
    </div>
  );
}
function Cpn_(e) {
  let { value: n, label: r } = e,
    i = r === undefined ? "Copy" : r,
    [a, o] = useState(false);
  if (!n) return null;
  let s = async () => {
    try {
      await navigator.clipboard.writeText(n);
      o(true);
      setTimeout(() => o(false), 1500);
    } catch {}
  };
  let l = a ? "Copied" : i;
  return (
    <button
      type="button"
      onClick={s}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-3xs font-bold text-slate-300 hover:text-[#6cc255] hover:border-[#6cc255] cursor-pointer"
    >
      <Copy className="w-3 h-3" /> {l}
    </button>
  );
}
function HelpDesk() {
  let [e, t] = useState(""),
    [r, i] = useState([]),
    [a, o] = useState(false),
    [s, c] = useState(""),
    [l, u] = useState(false),
    [d, f] = useState(null),
    [p, m] = useState(null),
    [g, _] = useState(false),
    [v, y] = useState(""),
    [x, S] = useState(""),
    [C, w] = useState(null),
    [D, k] = useState(""),
    [j, M] = useState(""),
    [P, I] = useState(""),
    [L, z] = useState(""),
    [te, re] = useState(""),
    [ae, oe] = useState("Goodwill credit"),
    [ce, le] = useState({
      account: true,
      email: true,
      phone: false,
      ip: false,
    }),
    [ue, de] = useState(""),
    [fe, pe] = useState(""),
    [he, ge] = useState(""),
    [_e, ve] = useState(false),
    ye = useRef(0),
    be = async (t) => {
      t?.preventDefault();
      let n = e.trim();
      if (n.length < 2) {
        c("Enter at least 2 characters.");
        return;
      }
      let r = ye.current + 1;
      ye.current = r;
      o(true);
      c("");
      try {
        let { users: e } = await searchUsers(n);
        if (ye.current !== r) return;
        i(e || []);
        u(true);
        (e || []).length === 1 && Se(e[0]);
      } catch (e) {
        ye.current === r && c(e.message || "Search failed");
      } finally {
        ye.current === r && o(false);
      }
    },
    xe = useCallback(async (e) => {
      _(true);
      y("");
      try {
        let t = await getUserDetail(e);
        return (m(t), z(t.identity?.email || ""), t);
      } catch (e) {
        return (y(e.message || "Could not load this account"), m(null), null);
      } finally {
        _(false);
      }
    }, []),
    Se = (e) => {
      let t = {
        userId: e.userId || null,
        email: e.email || null,
      };
      f(t);
      m(null);
      w(null);
      k("");
      M("");
      I("");
      re("");
      ve(false);
      pe("");
      ge("");
      de("");
      xe(t);
    };
  useEffect(() => {
    if (!C) return;
    let e = setTimeout(() => w(null), 6e3);
    return () => clearTimeout(e);
  }, [C]);
  let Ce = async (e, t, n) => {
      S(e);
      k("");
      w(null);
      try {
        let e = await t(),
          r = typeof n == "function" ? n(e) : n;
        return (r && w(r), await xe(d), e);
      } catch (e) {
        return (k(e.message || "That action failed"), null);
      } finally {
        S("");
      }
    },
    we = p?.identity,
    B = we?.userId || null,
    De = we?.email || null,
    V = p?.auth,
    H = p?.profile,
    Oe = (p?.bans || []).filter((e) => e.live),
    ke = clientLabel(
      {
        username: H?.username,
        full_name: H?.full_name,
        email: De,
      },
      De || "Unknown",
    );
  return (
    <section className="space-y-6">
      <div>
        <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent mb-2">Clients</p>
        <h1 className="font-campus text-4xl sm:text-5xl text-cream leading-none">Help Desk</h1>
        <p className="text-sm sm:text-base text-cream/60 mt-3 max-w-2xl">
          Look someone up by email, name, username, phone, or an order ID — then sort them out from here.
        </p>
      </div>
      <form onSubmit={be} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={e}
            onChange={(e) => t(e.target.value)}
            placeholder="jane@example.com · Jane Doe · janedoe · (555) 123-4567"
            className={`${cn} pl-8`}
          />
        </div>
        <button
          type="submit"
          disabled={a}
          className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
        >
          {a ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          Search
        </button>
      </form>
      {s && <p className="text-xs text-red-400">{s}</p>}
      {r.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 divide-y divide-slate-800 overflow-hidden">
          {r.map((e) => {
            let t = e.userId || e.email,
              n = d && (d.userId === e.userId || d.email === e.email);
            return (
              <button
                key={t}
                type="button"
                onClick={() => Se(e)}
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${n ? "bg-[#6cc255]/10" : "hover:bg-slate-900"}`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100 truncate">
                    {clientLabel(
                      {
                        username: e.username,
                        full_name: e.name,
                        email: e.email,
                      },
                      e.email || "Unknown",
                    )}
                  </p>
                  <p className="text-2xs text-slate-500 truncate">{e.email || "No email on file"}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {e.banned && (
                    <span className="px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider bg-red-500/15 text-red-400">
                      Banned
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider ${e.hasAccount ? "bg-[#6cc255]/15 text-[#6cc255]" : "bg-slate-800 text-slate-400"}`}
                  >
                    {e.hasAccount ? "Account" : "Guest"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
      {l && !r.length && !a && (
        <p className="text-xs text-slate-500 py-6 text-center">
          Nobody matched that. Try the exact email from their receipt — guest buyers exist only as an address.
        </p>
      )}
      {g && (
        <p className="text-xs text-slate-400 flex items-center gap-2 py-6">
          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
          {" Loading account…"}
        </p>
      )}
      {v && <p className="text-xs text-red-400">{v}</p>}
      {p && !g && (
        <div className="space-y-5">
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/60">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2 flex-wrap">
                  <UserRound className="w-5 h-5 text-[#6cc255] shrink-0" /> {ke}
                  {H?.role === "admin" && (
                    <span className="px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider bg-sky-500/15 text-sky-400">
                      Admin
                    </span>
                  )}
                  {!we.hasAccount && (
                    <span className="px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider bg-slate-800 text-slate-400">
                      Guest — no account
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                  <Mail className="w-3 h-3" /> {De || "—"}
                  <Cpn_ value={De} />
                  {H?.phone && (
                    <>
                      <Phone className="w-3 h-3 ml-2" /> {H.phone}
                    </>
                  )}
                </p>
                {B && (
                  <p className="text-3xs text-slate-600 mt-1 flex items-center gap-2">
                    <span className="font-mono">{B}</span>
                    <Cpn_ value={B} label="Copy ID" />
                  </p>
                )}
              </div>
              {Oe.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-2xs font-extrabold uppercase tracking-wider bg-red-500/15 text-red-400 border border-red-500/30">
                  <Ban className="w-3.5 h-3.5" /> {Oe.length}
                  {" active ban"}
                  {Oe.length === 1 ? "" : "s"}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              <Cdn_ label="Orders" value={p.totals.paidOrders} />
              <Cdn_ label="Spent" value={formatPrice(p.totals.spentCents)} />
              <Cdn_ label="Credits" value={p.totals.credits} />
              <Cdn_
                label="Refund requests"
                value={p.totals.openRefundRequests || p.refundRequests.length}
                tone={p.totals.openRefundRequests ? "warn" : "default"}
              />
            </div>
            {V && (
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-1.5 mt-4 pt-4 border-t border-slate-800 text-2xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Signed up</dt>
                  <dd className="text-slate-300">{formatDate(V.created_at)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Last sign-in</dt>
                  <dd className="text-slate-300">{V.last_sign_in_at ? un(V.last_sign_in_at) : "Never"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Email confirmed</dt>
                  <dd className={V.email_confirmed_at ? "text-[#6cc255]" : "text-amber-400"}>
                    {V.email_confirmed_at ? "Yes" : "No — cannot sign in"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Two-factor</dt>
                  <dd className="text-slate-300">
                    {p.mfaFactors.some((e) => e.status === "verified") ? "Enabled" : "Off"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Sign-in method</dt>
                  <dd className="text-slate-300">{V.providers?.join(", ") || "password"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Auth ban</dt>
                  <dd className={V.banned_until ? "text-red-400" : "text-slate-300"}>
                    {V.banned_until ? `Until ${formatDate(V.banned_until)}` : "None"}
                  </dd>
                </div>
              </dl>
            )}
          </div>
          {C && (
            <p className="flex items-start gap-2 p-3 rounded-xl border border-[#6cc255]/30 bg-[#6cc255]/10 text-xs text-[#6cc255]">
              <CircleCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {C}
            </p>
          )}
          {D && (
            <p className="flex items-start gap-2 p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-xs text-red-300">
              <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {D}
            </p>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Cfn_ title="Can't sign in" icon={KeyRound}>
              {B ? (
                <div className="space-y-4">
                  <div>
                    <button
                      type="button"
                      disabled={x === "reset"}
                      onClick={() =>
                        Ce(
                          "reset",
                          async () => {
                            let e = await adminSendPasswordReset({
                              userId: B,
                              email: De,
                            });
                            return (M(e.link || ""), e);
                          },
                          (e) =>
                            e?.emailed
                              ? `Reset email sent to ${e.email}. The link below works too, and expires in 1 hour.`
                              : "Reset link created. Email is not configured, so hand them the link below.",
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
                    >
                      {x === "reset" ? (
                        <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Mail className="w-3.5 h-3.5" />
                      )}
                      Send password reset
                    </button>
                    <p className="text-2xs text-slate-500 mt-1.5">
                      Emails them a reset link and shows it here, for when “I never got the email” is the
                      actual problem.
                    </p>
                    {j && (
                      <div className="mt-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                        <span className="text-3xs text-slate-400 font-mono truncate flex-1">{j}</span>
                        <Cpn_ value={j} label="Copy link" />
                      </div>
                    )}
                  </div>
                  <div className="pt-3 border-t border-slate-800">
                    <label className={ln}>Or set a password for them</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={P}
                        onChange={(e) => I(e.target.value)}
                        placeholder="Temporary password"
                        className={cn}
                      />
                      <button
                        type="button"
                        disabled={x === "password" || !!validatePassword(P)}
                        onClick={() =>
                          Ce(
                            "password",
                            () =>
                              adminSetPassword({
                                userId: B,
                                password: P,
                              }),
                            "Password set. Read it to them and tell them to change it once they are in.",
                          )
                        }
                        className="shrink-0 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-50 cursor-pointer"
                      >
                        Set
                      </button>
                    </div>
                    <p className="mt-1.5 text-2xs text-slate-500">
                      At least 8 characters, with an uppercase letter, a number, and a special character.
                    </p>
                  </div>
                  {V && !V.email_confirmed_at && (
                    <div className="pt-3 border-t border-slate-800">
                      <p className="text-xs text-amber-400 mb-2 flex items-start gap-1.5">
                        <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        Their email was never confirmed, so every sign-in is refused. Confirming it here fixes
                        that.
                      </p>
                      <button
                        type="button"
                        disabled={x === "confirm"}
                        onClick={() =>
                          Ce(
                            "confirm",
                            () =>
                              adminConfirmEmail({
                                userId: B,
                              }),
                            "Email confirmed. They can sign in now.",
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-60 cursor-pointer"
                      >
                        {x === "confirm" ? (
                          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CircleCheck className="w-3.5 h-3.5" />
                        )}
                        Confirm email address
                      </button>
                    </div>
                  )}
                  {p.mfaFactors.length > 0 && (
                    <div className="pt-3 border-t border-slate-800">
                      <label className={ln}>Two-factor</label>
                      <p className="text-2xs text-slate-500 mb-2">
                        {"Locked out after changing phones? Removing their "}
                        {p.mfaFactors.length}
                        {" enrolled device"}
                        {p.mfaFactors.length === 1 ? "" : "s"}
                        {" lets them sign in with just a password and set it up again."}
                      </p>
                      <button
                        type="button"
                        disabled={x === "mfa"}
                        onClick={() =>
                          Ce(
                            "mfa",
                            () =>
                              adminResetMfa({
                                userId: B,
                              }),
                            "Two-factor removed. They can sign in with their password alone.",
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold rounded-lg hover:border-amber-400 disabled:opacity-60 cursor-pointer"
                      >
                        {x === "mfa" ? (
                          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Smartphone className="w-3.5 h-3.5" />
                        )}
                        Remove two-factor
                      </button>
                    </div>
                  )}
                  <div className="pt-3 border-t border-slate-800">
                    <label className={ln}>Fix a wrong email address</label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={L}
                        onChange={(e) => z(e.target.value)}
                        placeholder="correct@example.com"
                        className={cn}
                      />
                      <button
                        type="button"
                        disabled={x === "email" || !L.trim() || L.trim().toLowerCase() === De}
                        onClick={() =>
                          Ce(
                            "email",
                            () =>
                              adminSetEmail({
                                userId: B,
                                email: L.trim(),
                              }),
                            "Email updated and confirmed. Their old address no longer signs in.",
                          )
                        }
                        className="shrink-0 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-50 cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                    <p className="text-2xs text-slate-500 mt-1.5">
                      For the signup typo. Past receipts keep the old address — their delivery links still
                      work.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No account to sign in to. This person buys as a guest — their downloads live on the
                  permanent link in their receipt, which you can resend from the order below.
                </p>
              )}
            </Cfn_>
            <Cfn_ title="Credits & goodwill" icon={Coins}>
              {B ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-300">
                    {"Balance: "}
                    <span className="font-extrabold text-[#6cc255]">{p.totals.credits}</span>
                    {" credits"}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={te}
                      onChange={(e) => re(e.target.value)}
                      placeholder="+5 or -2"
                      className={`${cn} w-28 shrink-0`}
                    />
                    <input
                      type="text"
                      value={ae}
                      onChange={(e) => oe(e.target.value)}
                      placeholder="Reason (goes on the ledger)"
                      className={cn}
                    />
                    <button
                      type="button"
                      disabled={x === "credits" || !te}
                      onClick={() =>
                        Ce(
                          "credits",
                          () =>
                            adminAdjustCredits({
                              userId: B,
                              delta: Number(te),
                              reason: ae,
                            }),
                          (e) => `Balance is now ${e.credits} credits.`,
                        )
                      }
                      className="shrink-0 px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-50 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {p.creditLedger.length > 0 && (
                    <ul className="pt-3 border-t border-slate-800 space-y-1 max-h-40 overflow-y-auto">
                      {p.creditLedger.map((e) => (
                        <li key={e.id} className="flex items-center justify-between gap-3 text-2xs">
                          <span className="text-slate-400 truncate">{e.reason || "Adjustment"}</span>
                          <span className="flex items-center gap-2 shrink-0">
                            <span className={e.delta > 0 ? "text-[#6cc255]" : "text-red-400"}>
                              {e.delta > 0 ? "+" : ""}
                              {e.delta}
                            </span>
                            <span className="text-slate-600">{formatDate(e.created_at)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Credits sit on an account balance, so there is nowhere to put them for a guest. Refund the
                  order instead, or have them create an account and look them up again.
                </p>
              )}
            </Cfn_>
          </div>
          <Cfn_ title={`Galleries (${p.galleries.length})`} icon={Images}>
            {p.galleries.length ? (
              <ul className="space-y-2">
                {p.galleries.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-950/40 border border-slate-800"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/galleries/${e.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-slate-100 hover:text-[#6cc255] truncate block"
                      >
                        {e.title}
                      </Link>
                      <p className="text-3xs text-slate-500">
                        {e.session_date ? `${formatDate(e.session_date)} · ` : ""}
                        {e.photo_count ?? 0}
                        {" photos"}
                        {e.download_limit
                          ? ` · ${e.download_count || 0}/${e.download_limit} downloads used`
                          : ""}
                        {e.expires_at ? ` · expires ${formatShortDate(e.expires_at)}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {e.view_locked && (
                        <span className="px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider bg-slate-800 text-amber-400">
                          Locked
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider ${e.status === "online" ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"}`}
                      >
                        {e.status === "online" ? "Online" : "Offline"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">
                No gallery is linked to this person. If they were sent a PIN and never used it, the gallery is
                still unclaimed — find it under Galleries and re-send the claim link.
              </p>
            )}
          </Cfn_>
          <Cfn_ title={`Orders (${p.purchases.length})`} icon={Ticket}>
            {p.purchases.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-2xs text-left">
                  <thead className="text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="py-1.5 pr-3 font-bold">Item</th>
                      <th className="py-1.5 pr-3 font-bold">Paid</th>
                      <th className="py-1.5 pr-3 font-bold">Status</th>
                      <th className="py-1.5 pr-3 font-bold">Downloads</th>
                      <th className="py-1.5 font-bold">Delivery link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {p.purchases.map((e) => {
                      let t = e.expires_at && new Date(e.expires_at) < new Date(),
                        n = e.access_token
                          ? `${window.location.origin}/purchases/${e.id}?token=${e.access_token}`
                          : `${window.location.origin}/purchases/${e.id}`;
                      return (
                        <tr key={e.id} className="text-slate-400 align-top">
                          <td className="py-2 pr-3">
                            <span className="text-slate-200 font-semibold">{e.product_name || e.kind}</span>
                            <span className="block text-slate-600">
                              {formatDate(e.paid_at || e.created_at)}
                            </span>
                          </td>
                          <td className="py-2 pr-3 whitespace-nowrap">
                            {e.amount_total == null ? "—" : formatPrice(e.amount_total)}
                            {e.refunded_amount_cents > 0 && (
                              <span className="block text-red-400">
                                −{formatPrice(e.refunded_amount_cents)}
                              </span>
                            )}
                          </td>
                          <td className="py-2 pr-3">
                            <span
                              className={
                                e.refunded_at
                                  ? "text-red-400"
                                  : e.status === "paid"
                                    ? "text-[#6cc255]"
                                    : "text-amber-400"
                              }
                            >
                              {e.refunded_at ? "Refunded" : e.status}
                            </span>
                            {t && <span className="block text-amber-400">Window closed</span>}
                          </td>
                          <td className="py-2 pr-3 whitespace-nowrap">
                            {e.download_count || 0}
                            {e.download_limit ? ` / ${e.download_limit}` : ""}
                          </td>
                          <td className="py-2">
                            <Cpn_ value={n} label="Copy" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="text-2xs text-slate-500 mt-2">
                  “I lost my download link” — copy the delivery link and send it. It is permanent and needs no
                  account. Refunds are issued from the Refunds section.
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No orders under this email or account.</p>
            )}
          </Cfn_>
          {(p.bookings.length > 0 || p.refundRequests.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {p.bookings.length > 0 && (
                <Cfn_ title={`Bookings (${p.bookings.length})`} icon={ShieldCheck}>
                  <ul className="space-y-2">
                    {p.bookings.map((e) => (
                      <li key={e.id} className="flex items-center justify-between gap-3 text-2xs">
                        <span className="text-slate-300 truncate">
                          {e.package || e.event_type || "Session"}
                          {e.event_date ? ` · ${formatDate(e.event_date)}` : ""}
                        </span>
                        <span className="text-slate-500 shrink-0 capitalize">{e.status}</span>
                      </li>
                    ))}
                  </ul>
                </Cfn_>
              )}
              {p.refundRequests.length > 0 && (
                <Cfn_ title={`Refund requests (${p.refundRequests.length})`} icon={Undo2}>
                  <ul className="space-y-2">
                    {p.refundRequests.map((e) => (
                      <li key={e.id} className="text-2xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-slate-300 truncate">{e.reason_code || "Refund request"}</span>
                          <span className="text-slate-500 shrink-0 capitalize">{e.status}</span>
                        </div>
                        <p className="text-slate-600">{formatDate(e.created_at)}</p>
                      </li>
                    ))}
                  </ul>
                </Cfn_>
              )}
            </div>
          )}
          <Cfn_ title="Restrictions" icon={ShieldOff} tone="danger">
            {Oe.length > 0 && (
              <ul className="space-y-2 mb-4">
                {Oe.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-950/40 border border-red-900/40"
                  >
                    <div className="min-w-0">
                      <p className="text-2xs font-semibold text-red-300">
                        {e.user_id
                          ? "Account"
                          : e.email
                            ? `Email · ${e.email}`
                            : e.phone
                              ? `Phone · ${e.phone}`
                              : `IP · ${e.ip_address}`}
                      </p>
                      <p className="text-3xs text-slate-500 truncate">
                        {e.reason}
                        {" · "}
                        {formatDate(e.created_at)}
                        {e.expires_at ? ` · until ${formatShortDate(e.expires_at)}` : " · permanent"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={x === `unban-${e.id}`}
                      onClick={() =>
                        Ce(
                          `unban-${e.id}`,
                          () =>
                            adminUnbanUser({
                              banId: e.id,
                              userId: B,
                            }),
                          "Restriction lifted.",
                        )
                      }
                      className="shrink-0 px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-3xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] disabled:opacity-60 cursor-pointer"
                    >
                      Lift
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="space-y-3">
              <div>
                <label className={ln}>What to block</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      key: "account",
                      label: "Account",
                      available: !!B,
                      hint: "Blocks sign-in",
                    },
                    {
                      key: "email",
                      label: "Email",
                      available: !!De,
                      hint: "Blocks new signups with it",
                    },
                    {
                      key: "phone",
                      label: "Phone",
                      available: !!H?.phone,
                      hint: H?.phone || "No phone on file",
                    },
                    {
                      key: "ip",
                      label: "IP address",
                      available: true,
                      hint: "Typed below",
                    },
                  ].map(({ key: e, label: t, available: n, hint: r }) => (
                    <button
                      key={e}
                      type="button"
                      disabled={!n}
                      title={r}
                      onClick={() =>
                        le((t) => ({
                          ...t,
                          [e]: !t[e],
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase tracking-wider cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${ce[e] && n ? "bg-red-500/20 border border-red-500 text-red-300" : "bg-slate-900 border border-slate-700 text-slate-400 hover:border-slate-500"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <p className="text-2xs text-slate-500 mt-1.5">
                  Banning only the account is easy to walk around — they sign up again. Blocking the email and
                  the IP as well is what actually stops someone coming back.
                </p>
              </div>
              {ce.ip && (
                <div>
                  <label className={ln}>IP address</label>
                  <input
                    type="text"
                    value={ue}
                    onChange={(e) => de(e.target.value)}
                    placeholder="203.0.113.42"
                    className={cn}
                  />
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={ln}>Reason</label>
                  <input
                    type="text"
                    value={fe}
                    onChange={(e) => pe(e.target.value)}
                    placeholder="Chargeback abuse, harassment…"
                    className={cn}
                  />
                </div>
                <div>
                  <label className={ln}>Lift automatically on (optional)</label>
                  <input
                    type="datetime-local"
                    value={he}
                    onChange={(e) => ge(e.target.value)}
                    className={cn}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                {_e ? (
                  <>
                    <span className="text-xs text-red-300">
                      {"Ban "}
                      {Object.entries(ce)
                        .filter(([, e]) => e)
                        .map(([e]) => e)
                        .join(" + ")}
                      ?
                    </span>
                    <button
                      type="button"
                      disabled={x === "ban"}
                      onClick={async () => {
                        await Ce(
                          "ban",
                          () =>
                            adminBanUser({
                              userId: B,
                              email: De,
                              phone: H?.phone || null,
                              ip: ue.trim() || null,
                              reason: fe,
                              expiresAt: he ? new Date(he).toISOString() : null,
                              scopes: Object.entries(ce)
                                .filter(([, e]) => e)
                                .map(([e]) => e),
                            }),
                          (e) =>
                            `${e.bans?.length || 0} restriction${e.bans?.length === 1 ? "" : "s"} applied.`,
                        );
                        ve(false);
                      }}
                      className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-500 disabled:opacity-60 cursor-pointer"
                    >
                      {x === "ban" ? "Applying…" : "Yes, ban"}
                    </button>
                    <button
                      type="button"
                      onClick={() => ve(false)}
                      className="px-4 py-2 bg-slate-800 text-slate-200 text-xs font-bold rounded-lg hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={!Object.values(ce).some(Boolean)}
                    onClick={() => ve(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-900/40 text-red-300 text-xs font-bold rounded-lg hover:bg-red-900/60 disabled:opacity-50 cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    {" Ban this person"}
                  </button>
                )}
                {Oe.length > 0 && (
                  <button
                    type="button"
                    disabled={x === "unban-all"}
                    onClick={() =>
                      Ce(
                        "unban-all",
                        () =>
                          adminUnbanUser({
                            userId: B,
                            email: De,
                          }),
                        "All restrictions lifted.",
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] disabled:opacity-60 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    {" Lift all restrictions"}
                  </button>
                )}
              </div>
            </div>
          </Cfn_>
        </div>
      )}
    </section>
  );
}
const hn = "block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1.5";
function Cgn_(e) {
  let { checked: n, onChange: r, title: i, children: a } = e,
    o = !!n,
    s = (e) => r(e.target.checked);
  return (
    <label className="flex items-start gap-2.5 cursor-pointer">
      <input type="checkbox" checked={o} onChange={s} className="mt-0.5 accent-[#6cc255] shrink-0" />
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-slate-200">{i}</span>
        <span className="block text-2xs text-slate-500 leading-relaxed">{a}</span>
      </span>
    </label>
  );
}
function CC_n_(e) {
  let { label: n, value: r, min: i, max: a, step: o, suffix: s, onChange: c } = e;
  let d = (e) => c(Number(e.target.value));
  return (
    <div>
      <label className={hn}>
        {n}{" "}
        <span className="text-slate-500 normal-case tracking-normal font-normal">
          {r}
          {s}
        </span>
      </label>
      <input
        type="range"
        min={i}
        max={a}
        step={o}
        value={r}
        onChange={d}
        className="w-full accent-[#6cc255] cursor-pointer"
      />
    </div>
  );
}
function WatermarkSettings(e) {
  let { gallery: n, coverUrl: r, onChange: i, saving: a } = e,
    o = a !== undefined && a,
    s = resolveWatermark(n);
  let c = s,
    l = (e) => i(e);
  let d = l;
  let p = (e) =>
    d({
      watermark_enabled: e,
    });
  let h = c.enabled && (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={hn} htmlFor="wm-text">
            Watermark text
          </label>
          <input
            id="wm-text"
            type="text"
            maxLength={80}
            value={n.watermark_text ?? ""}
            onChange={(e) =>
              d({
                watermark_text: e.target.value,
              })
            }
            placeholder="EditGenlx"
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]"
          />
        </div>
        <div>
          <label className={hn}>Colour</label>
          <div className="flex items-center gap-2 flex-wrap">
            {WATERMARK_COLORS.map((e) => (
              <button
                key={e.value}
                type="button"
                title={e.label}
                aria-label={e.label}
                onClick={() =>
                  d({
                    watermark_color: e.value,
                  })
                }
                className={`w-7 h-7 rounded-full border border-slate-600 cursor-pointer transition-transform hover:scale-110 ${c.color === e.value ? "ring-2 ring-offset-2 ring-offset-slate-900 ring-[#6cc255]" : ""}`}
                style={{
                  backgroundColor: e.value,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div>
        <label className={hn}>Placement</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {WATERMARK_STYLES.map((e) => (
            <button
              key={e.value}
              type="button"
              onClick={() =>
                d({
                  watermark_style: e.value,
                })
              }
              className={`text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${c.style === e.value ? "border-[#6cc255] bg-[#6cc255]/10 text-[#6cc255]" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
            >
              <p className="font-bold">{e.label}</p>
              <p className="text-3xs text-slate-500 mt-0.5">{e.description}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CC_n_
          label="Opacity"
          value={c.opacity}
          min={0.02}
          max={1}
          step={0.02}
          suffix=""
          onChange={(e) =>
            d({
              watermark_opacity: e,
            })
          }
        />
        <CC_n_
          label="Size"
          value={c.scale}
          min={0.4}
          max={3}
          step={0.1}
          suffix="×"
          onChange={(e) =>
            d({
              watermark_scale: e,
            })
          }
        />
        <CC_n_
          label="Angle"
          value={c.rotation}
          min={-90}
          max={90}
          step={5}
          suffix="°"
          onChange={(e) =>
            d({
              watermark_rotation: e,
            })
          }
        />
      </div>
      <div className="space-y-3 p-3 rounded-lg bg-slate-900/60 border border-slate-700">
        <Cgn_
          checked={c.identifyViewer}
          onChange={(e) =>
            d({
              watermark_identify_viewer: e,
            })
          }
          title="Stamp the viewer's name into the mark"
        >
          <span className="inline-flex items-center gap-1 text-[#6cc255]">
            <FingerprintPattern className="w-3 h-3" />
            {" Traceable"}
          </span>{" "}
          — each signed-in visitor sees their own name in the watermark, so a screenshot that gets passed
          around says who passed it. Guests just see the plain text.
        </Cgn_>
        <Cgn_
          checked={c.hideForOwner}
          onChange={(e) =>
            d({
              watermark_hide_for_owner: e,
            })
          }
          title="Hide the watermark from the client who owns this gallery"
        >
          They have paid for these photos, so marking their view is only friction.
        </Cgn_>
        <Cgn_
          checked={c.hideForAdmin}
          onChange={(e) =>
            d({
              watermark_hide_for_admin: e,
            })
          }
          title="Hide the watermark from you (admin)"
        >
          Off by default, so you see your own gallery exactly as a visitor does and can tell at a glance that
          the watermark is working. Turn it on if you would rather always browse clean.
        </Cgn_>
        {c.hideForAdmin && (
          <p className="flex items-start gap-2 p-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-2xs text-slate-400 leading-relaxed">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6cc255]" />
            <span>
              {
                "With this on you will not see the watermark on the gallery page. Check it with the preview below, or open the gallery and hit "
              }
              <em>Preview as a visitor</em>
              {" in the bar at the top."}
            </span>
          </p>
        )}
      </div>
      <div>
        <p className={hn}>
          <Eye className="w-3 h-3 inline mr-1" />
          {" Preview"}
        </p>
        <div className="relative h-56 rounded-xl overflow-hidden border border-slate-700 bg-slate-800">
          {r ? (
            <img src={r} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
              Set a cover photo to preview the watermark
            </div>
          )}
          <WatermarkOverlay
            settings={c}
            viewer={
              c.identifyViewer
                ? {
                    email: "client@example.com",
                  }
                : null
            }
          />
        </div>
        <p className="text-2xs text-slate-500 mt-1.5">
          Exactly what a visitor sees. With names switched on, theirs replaces the example address.
        </p>
      </div>
    </>
  );
  let _ = !!n.capture_guard_enabled,
    v = (e) =>
      d({
        capture_guard_enabled: e,
      });
  let T = o && <p className="text-2xs text-slate-500">Saving…</p>;
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-3xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-2">
          <Stamp className="w-3.5 h-3.5 text-[#6cc255]" />
          {" Watermark"}
        </h3>
        <Cgn_ checked={c.enabled} onChange={p} title="Watermark this gallery">
          Drawn over the photo in the browser, not burned into the file. Change it, restyle it, or turn it off
          at any time — the stored photos are never touched.
        </Cgn_>
      </div>
      {h}
      <div className="pt-5 border-t border-slate-800">
        <h3 className="text-3xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-2">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          {" Screenshot & recording deterrence"}
        </h3>
        <Cgn_ checked={_} onChange={v} title="Make this gallery hard to copy">
          Blocks right-click and drag-to-save, swallows the screenshot and print keys, clears the clipboard
          after PrintScreen, and hides the photos whenever the window loses focus or developer tools open —
          which is what most region-capture tools trigger.
        </Cgn_>
        <p className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-2xs text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300">Worth knowing:</strong>
          {
            " no website can truly prevent a screenshot or a screen recording — no browser gives a page that power, and a phone camera pointed at the monitor defeats everything regardless. This raises the effort and stops casual copying. Your real protection is that full-resolution files are never sent to a browser that hasn't paid for them, so what anyone captures is a watermarked, screen-sized preview. Turning on"
          }
          <em>{" stamp the viewer's name"}</em>
          {" above is the strongest deterrent here, because it makes a leak traceable."}
        </p>
      </div>
      {T}
    </div>
  );
}
const yn = [
  {
    value: "auto",
    label: "Auto",
    icon: WandSparkles,
    blurb:
      "Built from the gallery name. A number — or the session date, if the gallery is private — is added when the name is already taken.",
  },
  {
    value: "id",
    label: "Private ID",
    icon: Hash,
    blurb:
      "A random numeric address that gives nothing away. The gallery is password-locked, so nobody sees it without the password.",
  },
  {
    value: "manual",
    label: "Manual",
    icon: PenLine,
    blurb: "Type the address yourself. It turns red if another gallery already uses it.",
  },
];
function bn(e) {
  return String(e || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
const xn = "https://editgenlx.com/galleries/";
function SlugField(e) {
  let {
      mode: n,
      onModeChange: r,
      title: i,
      slug: a,
      onSlugChange: o,
      viewPassword: s,
      onViewPasswordChange: c,
      sessionDate: l,
      isPrivate: u,
      exceptId: d,
      disabled: p,
    } = e,
    m = u !== undefined && u,
    h = d === undefined ? null : d,
    g = p !== undefined && p,
    [_, v] = useState(null),
    y = useRef(0),
    b = bn(a);
  let x = b,
    S = () => {
      if (n !== "manual" || !x) return;
      let e = y.current + 1;
      y.current = e;
      let t = setTimeout(async () => {
        try {
          let t = await checkSlugAvailable(x, h);
          y.current === e &&
            v({
              slug: x,
              available: t.available,
            });
        } catch {
          y.current === e &&
            v({
              slug: x,
              available: null,
            });
        }
      }, 400);
      return () => clearTimeout(t);
    },
    C = [n, x, h];
  useEffect(S, C);
  let w =
      n === "manual"
        ? x
          ? _?.slug === x
            ? _.available === null
              ? "idle"
              : _.available
                ? "free"
                : "taken"
            : "checking"
          : "empty"
        : "idle",
    T = bn(i) || "gallery-name";
  let O = T,
    k = m && l ? `${O}-${String(l).slice(0, 10)}` : `${O}-2`;
  let A = k,
    j = yn.find((e) => e.value === n) || yn[0];
  let M = j,
    N = w === "taken" ? "border-red-500" : w === "free" ? "border-[#6cc255]" : "border-slate-700";
  let F = yn.map((e) => {
    let { value: t, label: i, icon: _Ca } = e;
    return (
      <button
        key={t}
        type="button"
        disabled={g}
        onClick={() => r(t)}
        aria-pressed={n === t}
        className={`flex items-center justify-center gap-1.5 min-h-10 px-2 rounded-xl text-sm font-bold cursor-pointer transition-colors disabled:opacity-50 ${n === t ? "bg-accent text-ink" : "text-cream/60 hover:text-cream"}`}
      >
        <_Ca className="w-4 h-4" /> {i}
      </button>
    );
  });
  let R = n === "auto" && (
    <div className="px-4 py-3 rounded-xl bg-ink/60 border border-cream/10 text-cream/60 text-sm space-y-1">
      <p className="break-all">
        {xn}
        <span className="font-bold text-cream">{O}</span>
      </p>
      <p className="text-xs text-cream/40 break-all">
        {"If that name is taken: "}
        {xn}
        <span className="font-semibold">{A}</span>
      </p>
    </div>
  );
  let z = n === "id" && (
    <div className="px-4 py-3 rounded-xl bg-ink/60 border border-cream/10 text-cream/60 text-sm">
      <p className="break-all">
        {xn}
        <span className="font-bold text-cream">g-4820193756</span>
      </p>
      <p className="text-xs text-cream/40 mt-1">The real digits are generated when you save.</p>
    </div>
  );
  let ee = n === "manual" && (
    <div>
      <div
        className={`flex items-center min-h-11 bg-ink border rounded-xl overflow-hidden text-sm transition-colors ${N}`}
      >
        <span className="self-stretch hidden sm:flex items-center px-3 bg-cream/5 text-cream/50 border-r border-cream/10 select-none">
          {xn}
        </span>
        <input
          type="text"
          value={a || ""}
          disabled={g}
          onChange={(e) => o(bn(e.target.value))}
          placeholder="varsity-softball-championship"
          className="w-full px-3 py-2.5 bg-transparent text-cream placeholder-cream/30 focus:outline-none disabled:opacity-50"
        />
        <span className="px-3 shrink-0">
          {w === "checking" && <LoaderCircle className="w-4 h-4 text-cream/50 animate-spin" />}
          {w === "free" && <Check className="w-4 h-4 text-accent" />}
          {w === "taken" && <XIcon className="w-4 h-4 text-red-500" />}
        </span>
      </div>
      {w === "taken" && (
        <p className="mt-1.5 text-sm text-red-400 font-semibold">
          Another gallery already uses this address. Pick a different one.
        </p>
      )}
      {w === "free" && <p className="mt-1.5 text-sm text-accent">This address is free.</p>}
      {w === "empty" && <p className="mt-1.5 text-sm text-cream/50">Type the address you want.</p>}
    </div>
  );
  let ne = n === "id" && <span className="text-sm font-semibold text-red-400">· required</span>;
  let ie = s || "",
    ae = (e) => c(e.target.value);
  let oe = n === "id" ? "Required for a private ID gallery" : "Leave blank for no password";
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-cream/80">Gallery address</label>
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-ink border border-cream/10">{F}</div>
      <p className="text-sm text-cream/50 leading-relaxed">{M.blurb}</p>
      {R}
      {z}
      {ee}
      <div className="p-4 rounded-2xl bg-ink/50 border border-cream/10 space-y-2.5">
        <label className="flex items-center gap-2 text-base font-bold text-cream">
          <Lock className="w-4.5 h-4.5 text-accent" />
          {" Viewing password"}
          {ne}
        </label>
        <input
          type="text"
          value={ie}
          disabled={g}
          onChange={ae}
          placeholder={oe}
          className="w-full min-h-11 px-4 py-2.5 bg-ink border border-cream/15 rounded-xl text-base sm:text-sm text-cream placeholder-cream/30 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:opacity-50"
        />
        <p className="text-sm text-cream/50">
          With a password set, visitors see a lock screen instead of the gallery until they enter it. You and
          the client who claimed the gallery are never asked for it.
        </p>
      </div>
    </div>
  );
}
function SuggestInput(e) {
  let { value: n, onChange: r, suggestions: i, placeholder: a, className: o, id: s } = e,
    c = i === undefined ? [] : i,
    l = a === undefined ? "" : a,
    u = o === undefined ? "" : o,
    [d, f] = useState(false),
    [p, m] = useState(-1),
    h = useRef(null),
    g = (n || "").trim().toLowerCase(),
    _ = c.filter((e) => !g || e.toLowerCase().includes(g)),
    v = d && _.length > 0,
    y = () => {
      if (!d) return;
      let e = (e) => {
        h.current && !h.current.contains(e.target) && f(false);
      };
      return (document.addEventListener("mousedown", e), () => document.removeEventListener("mousedown", e));
    };
  let b = [d];
  useEffect(y, b);
  let x = (e) => {
    r(e);
    f(false);
    m(-1);
  };
  let S = x,
    C = (e) => {
      if (!v) {
        e.key === "ArrowDown" && f(true);
        return;
      }
      e.key === "ArrowDown"
        ? (e.preventDefault(), m((e) => (e + 1) % _.length))
        : e.key === "ArrowUp"
          ? (e.preventDefault(), m((e) => (e <= 0 ? _.length - 1 : e - 1)))
          : e.key === "Enter" && p >= 0
            ? (e.preventDefault(), S(_[p]))
            : e.key === "Escape" && f(false);
    };
  let w = C,
    T = n || "",
    E = (e) => {
      r(e.target.value);
      f(true);
      m(-1);
    };
  let D = () => f(true);
  let k = c.length > 0 && (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Show previous values"
      onClick={() => f(wn)}
      className="absolute right-0.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-cream/50 hover:text-cream cursor-pointer"
    >
      <ChevronDown className={`w-4 h-4 transition-transform ${v ? "rotate-180" : ""}`} />
    </button>
  );
  let A = v && (
    <ul
      role="listbox"
      className="absolute z-40 top-full mt-1.5 left-0 right-0 max-h-60 overflow-y-auto bg-ink-soft border border-cream/15 rounded-xl shadow-2xl p-1"
    >
      {_.map((e, t) => (
        <li key={e}>
          <button
            type="button"
            role="option"
            aria-selected={t === p}
            onMouseEnter={() => m(t)}
            onClick={() => S(e)}
            className={`w-full min-h-10 text-left px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors ${t === p ? "bg-accent/15 text-accent" : "text-cream/80 hover:bg-cream/5"}`}
          >
            {e}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative" ref={h}>
      <input
        id={s}
        type="text"
        value={T}
        onChange={E}
        onFocus={D}
        onKeyDown={w}
        placeholder={l}
        autoComplete="off"
        role="combobox"
        aria-expanded={v}
        aria-autocomplete="list"
        className={u}
      />
      {k}
      {A}
    </div>
  );
}
function wn(e) {
  return !e;
}
const ar = {
  maxSizeMB: 0.45,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  fileType: "image/jpeg",
  initialQuality: 0.72,
};
async function compressForWeb(e, t) {
  let n = await imageCompression(e, {
      ...ar,
      onProgress: t ? (e) => t(Math.min(100, Math.round(e))) : undefined,
    }),
    r = e.name.replace(/\.[^.]+$/, "") || "preview";
  return new File([n], `${r}.preview.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}
const sr = {
  maxSizeMB: 0.15,
  maxWidthOrHeight: 800,
  useWebWorker: true,
  fileType: "image/jpeg",
  initialQuality: 0.7,
};
async function compressForCard(e) {
  let t = await imageCompression(e, sr),
    n = e.name.replace(/\.[^.]+$/, "") || "card";
  return new File([t], `${n}.card.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}
async function readImageSize(e) {
  if (typeof createImageBitmap == "function") {
    let t = await createImageBitmap(e),
      n = {
        width: t.width,
        height: t.height,
      };
    return (t.close?.(), n);
  }
  return new Promise((t, n) => {
    let r = URL.createObjectURL(e),
      i = new Image();
    i.onload = () => {
      URL.revokeObjectURL(r);
      t({
        width: i.naturalWidth,
        height: i.naturalHeight,
      });
    };
    i.onerror = () => {
      URL.revokeObjectURL(r);
      n(Error("Could not read image dimensions"));
    };
    i.src = r;
  });
}
const ur = "data-editgenlx-upload-relay";
function dr() {
  return typeof document < "u" && document.documentElement.hasAttribute(ur);
}
function fr(e) {
  window.dispatchEvent(
    new CustomEvent("editgenlx:enqueue-upload", {
      detail: e,
    }),
  );
}
function pr(e) {
  window.dispatchEvent(
    new CustomEvent("editgenlx:finalize-batch", {
      detail: e,
    }),
  );
}
function mr(e) {
  let t = (t) => e(t.detail);
  return (
    window.addEventListener("editgenlx:upload-status", t),
    () => window.removeEventListener("editgenlx:upload-status", t)
  );
}
const hr = "image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.tif,.tiff";
const gr = API_BASE || (typeof window < "u" ? window.location.origin : "");
async function _r(e) {
  let t = await e.arrayBuffer(),
    n = new Uint8Array(t),
    r = 32768,
    i = "";
  for (let e = 0; e < n.length; e += r) i += String.fromCharCode(...n.subarray(e, e + r));
  return btoa(i);
}
function PhotoUploader({ galleryId: e, teamName: t = "", onUploadComplete: n }) {
  let r = useRef(null),
    [i, a] = useState([]),
    [o, s] = useState(""),
    [c, l] = useState(""),
    [u, d] = useState(t || ""),
    [f, p] = useState(false),
    [m, g] = useState(""),
    [_, v] = useState(""),
    [y, b] = useState(() => dr());
  useEffect(() => {
    let e = setTimeout(() => b(dr()), 500);
    return () => clearTimeout(e);
  }, []);
  let x = useCallback((e) => {
      let t = Array.from(e || []);
      t.length &&
        (g(""),
        v(""),
        a((e) => [
          ...e,
          ...t.map((e) => ({
            id: crypto.randomUUID(),
            file: e,
            status: "queued",
            progress: 0,
            message: "",
          })),
        ]));
    }, []),
    S = (e) => {
      a((t) => t.filter((t) => t.id !== e));
    },
    C = (e, t) => {
      a((n) =>
        n.map((n) =>
          n.id === e
            ? {
                ...n,
                ...t,
              }
            : n,
        ),
      );
    },
    w = useRef(new Set());
  return (
    useEffect(
      () =>
        mr((e) => {
          w.current.has(e.batchId) &&
            (e.kind === "item-uploading"
              ? C(e.itemId, {
                  status: "uploading",
                  message: "Uploading in background…",
                })
              : e.kind === "item-done"
                ? C(e.itemId, {
                    status: "done",
                    progress: 100,
                    message: "Uploaded",
                  })
                : e.kind === "item-error"
                  ? C(e.itemId, {
                      status: "error",
                      message: e.message || "Upload failed",
                    })
                  : e.kind === "batch-complete" &&
                    (w.current.delete(e.batchId),
                    e.ok
                      ? v((e) => e || "Background uploads finished and were linked to the gallery.")
                      : g(e.errorMessage || "Background upload batch finished with errors."),
                    n?.()));
        }),
      [n],
    ),
    (
      <div className="space-y-5">
        <div
          className={`flex items-center gap-2 text-2xs font-semibold px-3 py-1.5 rounded-lg border w-fit ${y ? "bg-[#6cc255]/10 border-[#6cc255]/30 text-[#6cc255]" : "bg-slate-900/60 border-slate-700 text-slate-500"}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${y ? "bg-[#6cc255] animate-pulse" : "bg-slate-600"}`} />
          {y
            ? "Background uploader extension connected"
            : "Background uploader extension not detected — uploads will run in this tab"}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1">
              Player name
            </label>
            <input
              type="text"
              value={o}
              onChange={(e) => s(e.target.value)}
              placeholder="Optional tag for this batch"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
          <div>
            <label className="block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1">
              Player #
            </label>
            <input
              type="text"
              value={c}
              onChange={(e) => l(e.target.value)}
              placeholder="e.g. 12"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
          <div>
            <label className="block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1">
              Team
            </label>
            <input
              type="text"
              value={u}
              onChange={(e) => d(e.target.value)}
              placeholder="Team / school"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 bg-slate-900/60 border border-slate-700 rounded-lg">
          <p className="text-2xs text-slate-400">
            <span className="font-semibold text-slate-300">
              Watermarks live in the gallery's Protection tab.
            </span>{" "}
            They are drawn over the photo when it is viewed rather than burned into the upload, so you can
            restyle or remove them later without re-uploading anything.
          </p>
        </div>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            x(e.dataTransfer.files);
          }}
          onClick={() => r.current?.click()}
          className="h-40 border border-dashed border-slate-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#6cc255] hover:bg-slate-900/40 transition-colors"
        >
          <Upload className="w-7 h-7 text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-200">Drop high-res photos here</p>
          <p className="text-2xs text-slate-500 mt-1">Previews → Cloudflare R2 · Originals → Backblaze B2</p>
          <input
            ref={r}
            type="file"
            accept={hr}
            multiple
            className="hidden"
            onChange={(e) => {
              x(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        {i.length > 0 && (
          <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {i.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800"
              >
                <div className="shrink-0">
                  {e.status === "done" && <CircleCheck className="w-4 h-4 text-[#6cc255]" />}
                  {e.status === "error" && <CircleAlert className="w-4 h-4 text-red-400" />}
                  {!["done", "error"].includes(e.status) &&
                    (e.status === "queued" ? (
                      <span className="w-4 h-4 rounded-full border border-slate-600 block" />
                    ) : (
                      <LoaderCircle className="w-4 h-4 text-[#6cc255] animate-spin" />
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-200 truncate">{e.file.name}</p>
                  <div className="mt-1 h-1 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all ${e.status === "error" ? "bg-red-500" : "bg-[#6cc255]"}`}
                      style={{
                        width: `${e.progress || 0}%`,
                      }}
                    />
                  </div>
                  <p className="text-3xs text-slate-500 mt-0.5">
                    {(e.file.size / 1048576).toFixed(1)}
                    {" MB · "}
                    {e.message || e.status}
                  </p>
                </div>
                {e.status !== "uploading" && e.status !== "compressing" && (
                  <button
                    type="button"
                    onClick={() => S(e.id)}
                    className="text-slate-500 hover:text-red-400 cursor-pointer"
                    aria-label="Remove"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {m && (
          <p className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
            {m}
          </p>
        )}
        {_ && (
          <p className="text-xs text-[#6cc255] bg-[#6cc255]/10 border border-[#6cc255]/30 rounded-lg px-3 py-2">
            {_}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={f}
            onClick={() => {
              a([]);
              g("");
              v("");
            }}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            disabled={f || !i.length}
            onClick={async () => {
              if (!e) {
                g("Save the gallery before uploading photos.");
                return;
              }
              let r = i.filter((e) => e.status === "queued" || e.status === "error");
              if (!r.length) {
                g("Select at least one photo to upload.");
                return;
              }
              p(true);
              g("");
              v("");
              let a = [],
                s = dr(),
                l = s ? crypto.randomUUID() : null,
                d = s ? await getAccessToken() : null,
                f = u || t || e;
              s && d && w.current.add(l);
              let m = 0;
              try {
                for (let t of r)
                  try {
                    C(t.id, {
                      status: "compressing",
                      progress: 5,
                      message: "Compressing preview…",
                    });
                    let n = await compressForWeb(t.file, (e) => {
                        C(t.id, {
                          progress: Math.round(e * 0.35),
                          message: `Compressing ${e}%`,
                        });
                      }),
                      r = {
                        width: null,
                        height: null,
                      };
                    try {
                      r = await readImageSize(t.file);
                    } catch {}
                    C(t.id, {
                      status: "signing",
                      progress: 40,
                      message: "Requesting upload URLs…",
                    });
                    let i = await requestPhotoUpload({
                        galleryId: e,
                        filename: t.file.name,
                        previewContentType: "image/jpeg",
                        archiveContentType: t.file.type || "application/octet-stream",
                      }),
                      p = {
                        filename: t.file.name,
                        previewUrl: i.previewUrl,
                        previewKey: i.previewKey,
                        archiveKey: i.archiveKey,
                        archiveBucket: i.archiveBucket,
                        mimeType: t.file.type || "application/octet-stream",
                        width: r.width,
                        height: r.height,
                        fileSizeBytes: t.file.size,
                        previewSizeBytes: n.size,
                        playerName: o || null,
                        playerNumber: c || null,
                        teamName: u || null,
                      };
                    if (s && d) {
                      C(t.id, {
                        progress: 45,
                        message: "Encoding for background uploader…",
                      });
                      let [r, a] = await Promise.all([_r(n), _r(t.file)]);
                      fr({
                        batchId: l,
                        itemId: t.id,
                        filename: t.file.name,
                        galleryId: e,
                        galleryLabel: f,
                        apiBase: gr,
                        accessToken: d,
                        previewData: r,
                        previewKey: i.previewKey,
                        previewContentType: "image/jpeg",
                        archiveData: a,
                        archiveKey: i.archiveKey,
                        archiveContentType: t.file.type || "application/octet-stream",
                        registration: p,
                      });
                      m += 1;
                      C(t.id, {
                        status: "queued-remote",
                        progress: 60,
                        message: "Handed off to background uploader…",
                      });
                    } else
                      (C(t.id, {
                        status: "uploading",
                        progress: 50,
                        message: "Uploading preview to R2…",
                      }),
                        await uploadToBucket({
                          bucket: "r2",
                          key: i.previewKey,
                          uploadUrl: i.previewUploadUrl,
                          file: n,
                          contentType: "image/jpeg",
                        }),
                        C(t.id, {
                          progress: 75,
                          message: "Uploading original to B2…",
                        }),
                        await uploadToBucket({
                          bucket: "b2",
                          key: i.archiveKey,
                          uploadUrl: i.archiveUploadUrl,
                          file: t.file,
                          contentType: t.file.type || "application/octet-stream",
                        }),
                        a.push(p),
                        C(t.id, {
                          status: "done",
                          progress: 100,
                          message: "Uploaded",
                        }));
                  } catch (e) {
                    C(t.id, {
                      status: "error",
                      message: e.message || "Upload failed",
                    });
                  }
                s && m
                  ? (pr({
                      batchId: l,
                      galleryId: e,
                      galleryLabel: f,
                      apiBase: gr,
                      accessToken: d,
                      expectedCount: m,
                    }),
                    v(
                      `${m} photo${m === 1 ? "" : "s"} handed off to the background uploader — safe to close this tab.`,
                    ))
                  : a.length &&
                    (C(r[0]?.id, {
                      message: "Saving metadata…",
                    }),
                    await addPhotos(e, a),
                    v(`${a.length} photo${a.length === 1 ? "" : "s"} uploaded and linked.`),
                    n?.(a));
                let t = r.length - a.length - m;
                t > 0 && g(`${t} photo${t === 1 ? "" : "s"} failed. You can retry failed items.`);
              } catch (e) {
                g(e.message || "Upload pipeline failed");
              } finally {
                p(false);
              }
            }}
            className="px-5 py-2 text-xs font-bold rounded-lg bg-[#6cc255] text-slate-950 hover:bg-[#7ad362] disabled:opacity-50 cursor-pointer inline-flex items-center gap-2"
          >
            {f && <LoaderCircle className="w-3.5 h-3.5 animate-spin" />}
            {f ? "Uploading…" : "Compress & Upload"}
          </button>
        </div>
      </div>
    )
  );
}
function PhotoSectionsEditor({ photos: e, onChange: t }) {
  let [n, r] = useState(() => new Set()),
    [i, a] = useState(""),
    [o, s] = useState(false),
    [c, l] = useState(null),
    [u, d] = useState("All"),
    f = useMemo(() => {
      let t = new Map();
      for (let n of e) for (let e of n.tags || []) t.set(e, (t.get(e) || 0) + 1);
      return [...t.entries()].sort((e, t) => t[1] - e[1] || e[0].localeCompare(t[0]));
    }, [e]),
    p = useMemo(
      () =>
        u === "All"
          ? e
          : u === "Unsorted"
            ? e.filter((e) => !(e.tags || []).length)
            : e.filter((e) => (e.tags || []).includes(u)),
      [e, u],
    ),
    m = (e) => {
      r((t) => {
        let n = new Set(t);
        return (n.has(e) ? n.delete(e) : n.add(e), n);
      });
    },
    h = async (i, o) => {
      if (!(!n.size || !i.length)) {
        s(true);
        l(null);
        try {
          let { photos: s } = await updatePhotoSections(e[0].gallery_id, {
              photoIds: [...n],
              sections: i,
              mode: o,
            }),
            c = new Map(s.map((e) => [e.id, e.tags]));
          t(
            e.map((e) =>
              c.has(e.id)
                ? {
                    ...e,
                    tags: c.get(e.id),
                  }
                : e,
            ),
          );
          l({
            type: "ok",
            text:
              o === "remove"
                ? `Removed from ${i.join(", ")}.`
                : `${n.size} photo${n.size === 1 ? "" : "s"} → ${i.join(", ")}`,
          });
          r(new Set());
          a("");
        } catch (e) {
          l({
            type: "error",
            text: e.message || "Could not update sections",
          });
        } finally {
          s(false);
        }
      }
    },
    g = i
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
  return (
    <div className="p-4 bg-slate-900/60 border border-slate-700 rounded-lg space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="flex items-center gap-1.5 text-3xs font-bold text-slate-300 uppercase tracking-wider">
          <Tags className="w-3.5 h-3.5 text-[#6cc255]" />
          {" Sections"}
        </label>
        <span className="text-3xs text-slate-500">
          {n.size ? `${n.size} selected` : "Tap photos to select"}
        </span>
      </div>
      <p className="text-xs text-slate-500">
        Group a gallery so visitors can filter it — by team, by part of the day, by whatever this shoot needs
        (West, East, Game, Players, Halftime…). A photo can be in more than one.
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {["All", "Unsorted", ...f.map(([e]) => e)].map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => d(e)}
            className={`px-2.5 py-1 rounded-lg text-3xs font-bold cursor-pointer transition-colors ${u === e ? "bg-[#6cc255] text-slate-950" : "bg-slate-950 border border-slate-700 text-slate-400 hover:text-[#6cc255]"}`}
          >
            {e}
            {e !== "All" && e !== "Unsorted" && (
              <span className="opacity-60">
                {" · "}
                {f.find(([t]) => t === e)?.[1]}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => r(new Set(p.map((e) => e.id)))}
          className="text-3xs text-slate-400 hover:text-[#6cc255] underline cursor-pointer"
        >
          Select all shown
        </button>
        {n.size > 0 && (
          <button
            type="button"
            onClick={() => r(new Set())}
            className="text-3xs text-slate-400 hover:text-[#6cc255] underline cursor-pointer"
          >
            Clear selection
          </button>
        )}
      </div>
      <div className="max-h-72 overflow-y-auto grid grid-cols-3 sm:grid-cols-5 gap-2 p-2 bg-slate-950/60 border border-slate-800 rounded-lg">
        {p.map((e) => {
          let t = n.has(e.id);
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => m(e.id)}
              className={`relative h-20 rounded-md overflow-hidden border-2 cursor-pointer ${t ? "border-[#6cc255]" : "border-transparent hover:border-slate-600"}`}
            >
              <img src={e.preview_url} alt={e.filename} className="w-full h-full object-cover" />
              {t && <span className="absolute inset-0 bg-[#6cc255]/25" />}
              {!!(e.tags || []).length && (
                <span className="absolute bottom-0 left-0 right-0 bg-black/75 px-1 py-0.5 text-[8px] text-[#6cc255] truncate">
                  {e.tags.join(" · ")}
                </span>
              )}
            </button>
          );
        })}
        {!p.length && (
          <p className="col-span-full text-xs text-slate-500 py-4 text-center">
            Nothing in this section yet.
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="text"
          value={i}
          onChange={(e) => a(e.target.value)}
          placeholder="New section (or two, comma separated)"
          className="flex-1 min-w-40 px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded text-2xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]"
        />
        <button
          type="button"
          onClick={() => h(g, "add")}
          disabled={o || !n.size || !g.length}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-600 text-[#6cc255] text-3xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-50 cursor-pointer"
        >
          {o ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : null}Add to section
        </button>
      </div>
      {f.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-3xs text-slate-500 mr-1">Existing:</span>
          {f.map(([e]) => (
            <span
              key={e}
              className="inline-flex items-center rounded-lg overflow-hidden border border-slate-700"
            >
              <button
                type="button"
                onClick={() => h([e], "add")}
                disabled={o || !n.size}
                title={`Add the selected photos to ${e}`}
                className="px-2 py-1 bg-slate-950 text-3xs font-bold text-slate-300 hover:text-[#6cc255] disabled:opacity-40 cursor-pointer"
              >
                {e}
              </button>
              <button
                type="button"
                onClick={() => h([e], "remove")}
                disabled={o || !n.size}
                title={`Remove the selected photos from ${e}`}
                aria-label={`Remove the selected photos from ${e}`}
                className="px-1.5 py-1 bg-slate-900 text-slate-500 hover:text-red-400 disabled:opacity-40 cursor-pointer"
              >
                <XIcon className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {c && <p className={`text-2xs ${c.type === "ok" ? "text-[#6cc255]" : "text-red-400"}`}>{c.text}</p>}
    </div>
  );
}
const br = [
  {
    value: "percent",
    label: "Percentage off",
  },
  {
    value: "fixed",
    label: "Fixed amount off",
  },
];
const xr = [
  {
    value: "all",
    label: "Everything",
  },
  {
    value: "credits",
    label: "Download bundles only",
  },
  {
    value: "package",
    label: "Session packages only",
  },
  {
    value: "photos",
    label: "Photo selections only",
  },
];
function Sr(e) {
  if (!e) return "";
  if (e.discount_type === "percent") {
    let t = e.max_discount_cents ? ` (up to $${(e.max_discount_cents / 100).toFixed(2)})` : "";
    return `${e.value}% off${t}`;
  }
  return `$${(e.value / 100).toFixed(2)} off`;
}
const Cr =
  "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]";
const wr = "block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1";
const Tr = {
  code: "",
  description: "",
  discount_type: "percent",
  value: "",
  applies_to: "all",
  min_subtotal_cents: "",
  max_discount_cents: "",
  max_redemptions: "",
  per_user_limit: "",
  starts_at: "",
  expires_at: "",
  active: true,
};
function Er(e) {
  return `$${((e || 0) / 100).toFixed(2)}`;
}
function DiscountsPanel({ onBack: e }) {
  let [t, n] = useState([]),
    [r, i] = useState(0),
    [a, o] = useState(false),
    [s, c] = useState(""),
    [l, u] = useState(Tr),
    [d, f] = useState(null),
    [p, h] = useState(false),
    [g, _] = useState(false),
    v = useCallback(async () => {
      o(true);
      c("");
      try {
        let e = await listDiscounts();
        n(e.codes || []);
        i(e.totalDiscounted || 0);
      } catch (e) {
        c(e.message || "Could not load discount codes");
      } finally {
        o(false);
      }
    }, []);
  useEffect(() => {
    (async () => {
      await v();
    })();
  }, [v]);
  let y = (e) => (t) => {
      let n = t.target.type === "checkbox" ? t.target.checked : t.target.value;
      u((t) => ({
        ...t,
        [e]: n,
      }));
    },
    b = () => {
      u(Tr);
      f(null);
      h(false);
    },
    x = (e) => {
      f(e.id);
      h(true);
      u({
        code: e.code,
        description: e.description || "",
        discount_type: e.discount_type,
        value: e.discount_type === "percent" ? String(e.value) : (e.value / 100).toFixed(2),
        applies_to: e.applies_to,
        min_subtotal_cents: e.min_subtotal_cents ? (e.min_subtotal_cents / 100).toFixed(2) : "",
        max_discount_cents: e.max_discount_cents ? (e.max_discount_cents / 100).toFixed(2) : "",
        max_redemptions: e.max_redemptions ?? "",
        per_user_limit: e.per_user_limit ?? "",
        starts_at: e.starts_at ? e.starts_at.slice(0, 10) : "",
        expires_at: e.expires_at ? e.expires_at.slice(0, 10) : "",
        active: e.active,
      });
    },
    C = (e) => (e === "" || e == null ? null : Math.round(Number(e) * 100)),
    w = async (e) => {
      e.preventDefault();
      _(true);
      c("");
      let t = {
        code: l.code,
        description: l.description || null,
        discount_type: l.discount_type,
        value: l.discount_type === "percent" ? Math.round(Number(l.value)) : C(l.value),
        applies_to: l.applies_to,
        min_subtotal_cents: C(l.min_subtotal_cents) || 0,
        max_discount_cents: C(l.max_discount_cents),
        max_redemptions: l.max_redemptions === "" ? null : Number(l.max_redemptions),
        per_user_limit: l.per_user_limit === "" ? null : Number(l.per_user_limit),
        starts_at: l.starts_at || null,
        expires_at: l.expires_at || null,
        active: l.active,
      };
      try {
        d ? await updateDiscount(d, t) : await createDiscount(t);
        b();
        v();
      } catch (e) {
        c(e.message || "Could not save the code");
      } finally {
        _(false);
      }
    },
    T = async (e) => {
      c("");
      try {
        await updateDiscount(e.id, {
          active: !e.active,
        });
        v();
      } catch (e) {
        c(e.message || "Could not update the code");
      }
    },
    E = async (e) => {
      if (
        window.confirm(
          `Delete ${e.code}? Its redemption history goes with it. Deactivating instead keeps the record.`,
        )
      )
        try {
          await deleteDiscount(e.id);
          v();
        } catch (e) {
          c(e.message || "Could not delete the code");
        }
    },
    D = t.filter((e) => e.active).length,
    O = t.reduce((e, t) => e + (t.redemption_count || 0), 0);
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent mb-2 flex items-center gap-2">
            <Ticket className="w-4 h-4" />
            {" Money"}
          </p>
          <h1 className="font-campus text-4xl sm:text-5xl text-cream leading-none">Discount codes</h1>
        </div>
        <button
          onClick={e}
          className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-cream/15 text-sm font-semibold text-cream/80 hover:border-accent hover:text-accent cursor-pointer transition-colors"
        >
          ← Galleries
        </button>
      </div>
      {s && (
        <div className="p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-red-300 text-xs">{s}</div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Active codes",
            value: D,
            icon: Tag,
          },
          {
            label: "Total codes",
            value: t.length,
            icon: Ticket,
          },
          {
            label: "Times used",
            value: O,
            icon: Users,
          },
          {
            label: "Given away",
            value: Er(r),
            icon: Percent,
            tone: "text-amber-400",
          },
        ].map(({ label: e, value: t, icon: _Cn, tone: r }) => (
          <div key={e} className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">{e}</span>
              <_Cn className="w-3.5 h-3.5 text-[#6cc255]" />
            </div>
            <p className={`text-2xl font-extrabold mt-1 ${r || "text-white"}`}>{t}</p>
          </div>
        ))}
      </div>
      <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <h2 className="text-sm font-bold text-white">{d ? `Edit ${l.code}` : "New code"}</h2>
          {!p && (
            <button
              onClick={() => h(true)}
              className="px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer"
            >
              + New code
            </button>
          )}
        </div>
        {p && (
          <form onSubmit={w} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={wr}>Code</label>
                <input
                  type="text"
                  required
                  value={l.code}
                  onChange={(e) =>
                    u((t) => ({
                      ...t,
                      code: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="MILITARY"
                  className={`${Cr} uppercase tracking-wider`}
                />
              </div>
              <div>
                <label className={wr}>Description (for you, not the buyer)</label>
                <input
                  type="text"
                  value={l.description}
                  onChange={y("description")}
                  placeholder="e.g. Spring mini-session promo"
                  className={Cr}
                />
              </div>
              <div>
                <label className={wr}>Applies to</label>
                <select value={l.applies_to} onChange={y("applies_to")} className={`${Cr} cursor-pointer`}>
                  {xr.map((e) => (
                    <option key={e.value} value={e.value}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={wr}>Discount</label>
                <select
                  value={l.discount_type}
                  onChange={y("discount_type")}
                  className={`${Cr} cursor-pointer`}
                >
                  {br.map((e) => (
                    <option key={e.value} value={e.value}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={wr}>
                  {l.discount_type === "percent" ? "Percent off" : "Amount off ($)"}
                </label>
                <input
                  type="number"
                  required
                  min={l.discount_type === "percent" ? 1 : 0.01}
                  max={l.discount_type === "percent" ? 100 : undefined}
                  step={l.discount_type === "percent" ? 1 : 0.01}
                  value={l.value}
                  onChange={y("value")}
                  className={Cr}
                />
              </div>
              <div>
                <label className={wr}>Max discount ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={l.max_discount_cents}
                  onChange={y("max_discount_cents")}
                  placeholder="No cap"
                  className={Cr}
                />
                <p className="text-3xs text-slate-500 mt-1">Caps a percentage code</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className={wr}>Min order ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={l.min_subtotal_cents}
                  onChange={y("min_subtotal_cents")}
                  placeholder="0"
                  className={Cr}
                />
              </div>
              <div>
                <label className={wr}>Total uses</label>
                <input
                  type="number"
                  min="1"
                  value={l.max_redemptions}
                  onChange={y("max_redemptions")}
                  placeholder="Unlimited"
                  className={Cr}
                />
              </div>
              <div>
                <label className={wr}>Uses per person</label>
                <input
                  type="number"
                  min="1"
                  value={l.per_user_limit}
                  onChange={y("per_user_limit")}
                  placeholder="Unlimited"
                  className={Cr}
                />
              </div>
              <div>
                <label className={wr}>Expires</label>
                <input type="date" value={l.expires_at} onChange={y("expires_at")} className={Cr} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={l.active}
                  onChange={y("active")}
                  className="accent-[#6cc255] cursor-pointer"
                />
                Active
              </label>
              <p className="text-3xs text-slate-500 leading-relaxed max-w-2xl">
                {
                  "Giving someone a discount for who they are — service, first responder, teacher, student? Confirm it yourself, then set "
                }
                <strong className="text-slate-400">Total uses</strong>
                {" to 1 and send them their own code. Real verification, and the code can't spread."}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={b}
                className="px-5 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={g}
                className="px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60"
              >
                {g ? "Saving…" : d ? "Save changes" : "Create code"}
              </button>
            </div>
          </form>
        )}
      </div>
      <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <h2 className="text-sm font-bold text-white mb-4">Codes</h2>
        {a ? (
          <p className="text-xs text-slate-500">Loading…</p>
        ) : t.length === 0 ? (
          <p className="text-xs text-slate-500">No codes yet.</p>
        ) : (
          <ul className="space-y-2">
            {t.map((e) => {
              let t = e.max_redemptions != null && e.redemption_count >= e.max_redemptions,
                n = e.expires_at && new Date(e.expires_at) < new Date();
              return (
                <li
                  key={e.id}
                  className="flex items-start gap-3 px-3 py-3 rounded-lg bg-slate-900/70 border border-slate-800"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-100 flex items-center gap-2 flex-wrap">
                      <span className="font-mono tracking-wider">{e.code}</span>
                      <span className="text-xs font-semibold text-[#6cc255]">{Sr(e)}</span>
                      {!e.active && (
                        <span className="text-3xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-700 text-slate-400">
                          Off
                        </span>
                      )}
                      {n && (
                        <span className="text-3xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">
                          Expired
                        </span>
                      )}
                      {t && (
                        <span className="text-3xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400">
                          Used up
                        </span>
                      )}
                      {e.max_redemptions === 1 && (
                        <span className="text-3xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400">
                          Single use
                        </span>
                      )}
                    </p>
                    {e.description && <p className="text-xs text-slate-400 mt-0.5">{e.description}</p>}
                    <p className="text-3xs text-slate-500 mt-1">
                      {"Used "}
                      {e.redemption_count}
                      {e.max_redemptions == null ? " times" : ` of ${e.max_redemptions}`}
                      {" · "}
                      {Er(e.total_discounted_cents)}
                      {" given away"}
                      {e.per_user_limit != null && ` · ${e.per_user_limit} per person`}
                      {e.expires_at && ` · expires ${new Date(e.expires_at).toLocaleDateString()}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => T(e)}
                    className={`px-2.5 py-1 rounded-lg text-3xs font-bold uppercase tracking-wider cursor-pointer shrink-0 ${e.active ? "bg-[#6cc255] text-slate-950" : "bg-slate-800 text-slate-400 border border-slate-700"}`}
                  >
                    {e.active ? "On" : "Off"}
                  </button>
                  <button
                    type="button"
                    onClick={() => x(e)}
                    className="text-slate-500 hover:text-[#6cc255] cursor-pointer shrink-0"
                    aria-label="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => E(e)}
                    className="text-slate-500 hover:text-red-400 cursor-pointer shrink-0"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
const Or = [
  {
    key: "month",
    label: "This month",
  },
  {
    key: "30d",
    label: "Last 30 days",
  },
  {
    key: "year",
    label: "This year",
  },
  {
    key: "all",
    label: "All time",
  },
];
const kr = {
  purchase: "Sale",
  refund: "Refund",
  manual: "Manual",
};
const Ar =
  "w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]";
const jr = "block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1";
function Mr(e) {
  let t = (Math.abs(e || 0) / 100).toFixed(2);
  return `${(e || 0) < 0 ? "−" : ""}$${t}`;
}
function Nr(e) {
  let t = Math.abs(e || 0) / 100;
  return t >= 1e3 ? `$${(t / 1e3).toFixed(1)}k` : `$${Math.round(t)}`;
}
function Pr() {
  return new Date().toISOString().slice(0, 10);
}
function Fr(e) {
  let t = new Date();
  if (e === "month") return Pr().slice(0, 7) + "-01";
  if (e === "year") return `${t.getFullYear()}-01-01`;
  if (e === "30d") {
    let e = new Date(t);
    return (e.setDate(e.getDate() - 30), e.toISOString().slice(0, 10));
  }
  return "0000-01-01";
}
function Ir(e) {
  let [t, n] = e.split("-");
  return {
    short: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
      Number(n) - 1
    ],
    year: t,
  };
}
function Lr(e) {
  let { label: n, value: r, icon: Ci_, tone: a, hint: o } = e,
    s = a === undefined ? "text-white" : a;
  let d = `text-2xl font-extrabold mt-1 ${s}`;
  let p = o && <p className="text-3xs text-slate-500 mt-0.5">{o}</p>;
  return (
    <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
      <div className="flex items-center justify-between">
        <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">{n}</span>
        <Ci_ className="w-3.5 h-3.5 text-[#6cc255]" />
      </div>
      <p className={d}>{r}</p>
      {p}
    </div>
  );
}
function MonthlyChart(e) {
  let { months: n } = e,
    r = Math.max(...n.map(zr), 1);
  let i = r;
  let c;
  {
    let e = (e) => {
      let { short: t, year: n } = Ir(e.key);
      return (
        <div key={e.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
          <span className="text-4xs font-bold text-slate-400 tabular-nums">
            {e.net === 0 ? "" : Nr(e.net)}
          </span>
          <div className="w-full flex items-end justify-center gap-0.5 h-full">
            <div
              className="w-1/2 bg-[#6cc255] rounded-t-sm min-h-0.5 transition-all"
              style={{
                height: `${(e.income / i) * 100}%`,
              }}
              title={`${t} ${n} income: ${Mr(e.income)}`}
            />
            <div
              className="w-1/2 bg-red-500 rounded-t-sm min-h-0.5 transition-all"
              style={{
                height: `${(e.expenses / i) * 100}%`,
              }}
              title={`${t} ${n} spending: ${Mr(e.expenses)}`}
            />
          </div>
          <span className="text-4xs text-slate-500 font-medium">{t}</span>
        </div>
      );
    };
    c = n.map(e);
  }
  return (
    <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
        <h2 className="text-sm font-bold text-white">Last 12 months</h2>
        <div className="flex items-center gap-4 text-3xs font-bold uppercase tracking-wider">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#6cc255]" />
            {" Income"}
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500" />
            {" Spending"}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="flex items-end gap-2 sm:gap-3 min-w-130 h-44">{c}</div>
      </div>
    </div>
  );
}
function zr(e) {
  return Math.max(e.income, e.expenses);
}
function CategoryBreakdown(e) {
  let { categories: n, total: r } = e;
  if (!n.length) return null;
  let a;
  {
    let e = (e) => (
      <li key={`${e.type}-${e.name}`}>
        <div className="flex items-center justify-between gap-3 text-xs mb-1">
          <span className="text-slate-300 font-medium truncate">
            {e.name}
            <span className="ml-2 text-3xs uppercase tracking-wider text-slate-600">{e.type}</span>
          </span>
          <span
            className={`font-bold tabular-nums shrink-0 ${e.type === "income" ? "text-[#6cc255]" : "text-red-400"}`}
          >
            {Mr(e.amount)}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full ${e.type === "income" ? "bg-[#6cc255]" : "bg-red-500"}`}
            style={{
              width: `${r ? Math.max((e.amount / r) * 100, 1) : 0}%`,
            }}
          />
        </div>
      </li>
    );
    a = n.map(e);
  }
  return (
    <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
      <h2 className="text-sm font-bold text-white mb-4">Where it went</h2>
      <ul className="space-y-2.5">{a}</ul>
    </div>
  );
}
function FinancePanel({ onBack: e }) {
  let [t, n] = useState([]),
    [r, i] = useState(false),
    [a, o] = useState(""),
    [s, c] = useState("month"),
    [l, u] = useState("all"),
    [d, f] = useState(null),
    [p, m] = useState("income"),
    [h, g] = useState(""),
    [_, v] = useState(""),
    [y, b] = useState(""),
    [x, C] = useState(Pr),
    [w, T] = useState(false),
    [E, D] = useState(false),
    O = useCallback(async () => {
      i(true);
      o("");
      try {
        let { entries: e } = await getFinance();
        n(e || []);
      } catch (e) {
        o(e.message || "Could not load finance entries");
      } finally {
        i(false);
      }
    }, []);
  useEffect(() => {
    (async () => {
      await O();
    })();
  }, [O]);
  let k = useMemo(() => {
      let e = Fr(s),
        n = t.filter((t) => (t.occurred_on || "") >= e),
        r = (e) => e.reduce((e, t) => e + (t.amount_cents || 0), 0),
        i = r(n.filter((e) => e.type === "income")),
        a = r(n.filter((e) => e.type === "expense")),
        o = r(n.filter((e) => e.type === "expense" && e.source === "refund")),
        c = n.filter((e) => e.type === "income" && e.source === "purchase"),
        l = t.filter((e) => e.type === "expense" && e.source === "refund" && e.refund_id == null).length,
        u = r(t.filter((e) => e.type === "income")),
        d = r(t.filter((e) => e.type === "expense"));
      return {
        income: i,
        expenses: a,
        net: i - a,
        refunds: o,
        salesCount: c.length,
        averageSale: c.length ? Math.round(r(c) / c.length) : 0,
        netPosition: u - d,
        allIncome: u,
        allExpenses: d,
        entriesInPeriod: n.length,
        duplicateRefunds: l,
      };
    }, [t, s]),
    A = useMemo(() => {
      let e = new Map(),
        n = new Date();
      n.setDate(1);
      for (let t = 11; t >= 0; --t) {
        let r = new Date(n);
        r.setMonth(r.getMonth() - t);
        e.set(r.toISOString().slice(0, 7), {
          income: 0,
          expenses: 0,
        });
      }
      for (let n of t) {
        let t = (n.occurred_on || "").slice(0, 7),
          r = e.get(t);
        r && (n.type === "income" ? (r.income += n.amount_cents || 0) : (r.expenses += n.amount_cents || 0));
      }
      return [...e.entries()].map(([e, t]) => ({
        key: e,
        ...t,
        net: t.income - t.expenses,
      }));
    }, [t]),
    j = useMemo(() => {
      let e = Fr(s),
        n = new Map();
      for (let r of t) {
        if ((r.occurred_on || "") < e) continue;
        let t = r.category || "Uncategorized",
          i = `${r.type}|${t}`;
        n.set(i, (n.get(i) || 0) + (r.amount_cents || 0));
      }
      return [...n.entries()]
        .map(([e, t]) => {
          let [n, r] = e.split("|");
          return {
            type: n,
            name: r,
            amount: t,
          };
        })
        .sort((e, t) => t.amount - e.amount)
        .slice(0, 8);
    }, [t, s]),
    M = j.length ? j[0].amount : 0,
    N = useMemo(() => {
      let e = Fr(s);
      return t
        .filter((t) => (t.occurred_on || "") >= e)
        .filter((e) => l === "all" || (e.source || "manual") === l);
    }, [t, s, l]),
    P = () => {
      f(null);
      m("income");
      g("");
      v("");
      b("");
      C(Pr());
      D(false);
    },
    F = async (e) => {
      if ((e.preventDefault(), !h || Number(h) < 0)) {
        o("Enter a valid amount.");
        return;
      }
      T(true);
      o("");
      let t = {
        type: p,
        amount: h,
        description: _ || null,
        category: y || null,
        occurred_on: x,
      };
      try {
        if (d) {
          let { entry: e } = await updateFinanceEntry(d, t);
          n((t) => t.map((t) => (t.id === e.id ? e : t)));
        } else {
          let { entry: e } = await createFinanceEntry(t);
          n((t) => [e, ...t]);
        }
        P();
      } catch (e) {
        o(e.message || "Could not save entry");
      } finally {
        T(false);
      }
    },
    I = (e) => {
      f(e.id);
      m(e.type);
      g((e.amount_cents / 100).toString());
      v(e.description || "");
      b(e.category || "");
      C(e.occurred_on);
      D(true);
    },
    L = async (e) => {
      if (!(
        e.source !== "manual" &&
        !window.confirm(
          "This row was created automatically from a real payment. Deleting it makes the books disagree with what actually happened. Delete anyway?",
        )
      ))
        try {
          await deleteFinanceEntry(e.id);
          n((t) => t.filter((t) => t.id !== e.id));
          d === e.id && P();
        } catch (e) {
          o(e.message || "Could not delete entry");
        }
    },
    R = Or.find((e) => e.key === s)?.label.toLowerCase() || "";
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent mb-2 flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            {" Money"}
          </p>
          <h1 className="font-campus text-4xl sm:text-5xl text-cream leading-none">Finance</h1>
        </div>
        <button
          onClick={e}
          className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-cream/15 text-sm font-semibold text-cream/80 hover:border-accent hover:text-accent cursor-pointer transition-colors"
        >
          ← Galleries
        </button>
      </div>
      {a && (
        <div className="p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-red-300 text-xs">{a}</div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {Or.map((e) => (
          <button
            key={e.key}
            onClick={() => c(e.key)}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${s === e.key ? "bg-[#6cc255] text-slate-950" : "bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-[#6cc255]"}`}
          >
            {e.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Lr
          label="Income"
          value={Mr(k.income)}
          icon={TrendingUp}
          tone="text-[#6cc255]"
          hint={`${k.salesCount} sale${k.salesCount === 1 ? "" : "s"} ${R}`}
        />
        <Lr
          label="Spending"
          value={Mr(k.expenses)}
          icon={TrendingDown}
          tone="text-red-400"
          hint={k.refunds > 0 ? `${Mr(k.refunds)} of it refunds` : "No refunds"}
        />
        <Lr
          label="Net"
          value={Mr(k.net)}
          icon={DollarSign}
          tone={k.net >= 0 ? "text-white" : "text-red-400"}
          hint={R}
        />
        <Lr
          label="Average sale"
          value={Mr(k.averageSale)}
          icon={Receipt}
          hint={k.salesCount ? `across ${k.salesCount}` : "no sales yet"}
        />
      </div>
      <div className="p-4 sm:p-5 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#6cc255]/10 border border-[#6cc255]/30">
            <Wallet className="w-5 h-5 text-[#6cc255]" />
          </div>
          <div>
            <p className="text-3xs font-bold uppercase tracking-wider text-slate-500">
              Net position · all time
            </p>
            <p className={`text-3xl font-extrabold ${k.netPosition >= 0 ? "text-white" : "text-red-400"}`}>
              {Mr(k.netPosition)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs">
          <div>
            <p className="text-slate-500">Total taken in</p>
            <p className="text-[#6cc255] font-bold text-base">{Mr(k.allIncome)}</p>
          </div>
          <div>
            <p className="text-slate-500">Total paid out</p>
            <p className="text-red-400 font-bold text-base">{Mr(k.allExpenses)}</p>
          </div>
          <div>
            <p className="text-slate-500">Entries on file</p>
            <p className="text-slate-200 font-bold text-base">{t.length}</p>
          </div>
        </div>
        <p className="text-3xs text-slate-600 w-full leading-relaxed">
          Everything recorded here, income minus spending. Sales and refunds book themselves; Stripe's
          processing fees are not deducted automatically — add them as an expense from your Stripe payout
          report.
        </p>
      </div>
      <MonthlyChart months={A} />
      <CategoryBreakdown categories={j} total={M} />
      <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <h2 className="text-sm font-bold text-white">{d ? "Edit entry" : "Add an entry by hand"}</h2>
          {!E && !d && (
            <button
              onClick={() => D(true)}
              className="px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer"
            >
              + New entry
            </button>
          )}
        </div>
        {(E || d) && (
          <form onSubmit={F} className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => m("income")}
                className={`flex-1 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${p === "income" ? "bg-[#6cc255] text-slate-950" : "bg-slate-800 text-slate-300 border border-slate-700"}`}
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => m("expense")}
                className={`flex-1 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${p === "expense" ? "bg-red-500 text-white" : "bg-slate-800 text-slate-300 border border-slate-700"}`}
              >
                Expense
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={jr}>Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={h}
                  onChange={(e) => g(e.target.value)}
                  className={Ar}
                />
              </div>
              <div>
                <label className={jr}>Category</label>
                <input
                  type="text"
                  value={y}
                  onChange={(e) => b(e.target.value)}
                  placeholder="e.g. Equipment, Travel"
                  className={Ar}
                />
              </div>
              <div>
                <label className={jr}>Date</label>
                <input type="date" value={x} onChange={(e) => C(e.target.value)} className={Ar} />
              </div>
            </div>
            <div>
              <label className={jr}>Description</label>
              <input
                type="text"
                value={_}
                onChange={(e) => v(e.target.value)}
                placeholder="Optional"
                className={Ar}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={P}
                className="px-5 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={w}
                className="px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60"
              >
                {w ? "Saving…" : d ? "Save changes" : "Add entry"}
              </button>
            </div>
          </form>
        )}
      </div>
      <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <h2 className="text-sm font-bold text-white">
            {"Entries "}
            <span className="text-slate-500 font-normal">({N.length})</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {["all", "purchase", "refund", "manual"].map((e) => (
              <button
                key={e}
                onClick={() => u(e)}
                className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${l === e ? "bg-slate-700 text-white" : "bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-[#6cc255]"}`}
              >
                {e === "all" ? "All" : kr[e]}
              </button>
            ))}
          </div>
        </div>
        {r ? (
          <p className="text-xs text-slate-500">Loading…</p>
        ) : N.length === 0 ? (
          <p className="text-xs text-slate-500">Nothing recorded for this period.</p>
        ) : (
          <ul className="space-y-2">
            {N.map((e) => {
              let t = e.source || "manual";
              return (
                <li
                  key={e.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-800"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-200 truncate">
                      {e.description || (e.type === "income" ? "Income" : "Expense")}
                      {e.category && (
                        <span className="ml-2 text-3xs font-bold uppercase tracking-wider text-slate-500">
                          {e.category}
                        </span>
                      )}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                      {formatShortDate(e.occurred_on)}
                      {t !== "manual" && (
                        <span
                          className={`px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${t === "refund" ? "bg-red-500/15 text-red-400" : "bg-[#6cc255]/15 text-[#6cc255]"}`}
                        >
                          {"Auto · "}
                          {kr[t]}
                        </span>
                      )}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums ${e.type === "income" ? "text-[#6cc255]" : "text-red-400"}`}
                  >
                    {e.type === "income" ? "+" : "−"}
                    {Mr(e.amount_cents)}
                  </span>
                  <button
                    type="button"
                    onClick={() => I(e)}
                    className="text-slate-500 hover:text-[#6cc255] cursor-pointer"
                    aria-label="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => L(e)}
                    className="text-slate-500 hover:text-red-400 cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {k.refunds > 0 && (
        <p className="text-2xs text-slate-500 flex items-center gap-1.5">
          <Undo2 className="w-3 h-3" />
          Refunds you issue are booked here as expenses automatically — no need to add them by hand.
        </p>
      )}
    </section>
  );
}
const Hr = [
  {
    key: "orders",
    label: "Orders",
  },
  {
    key: "requests",
    label: "Requests",
  },
  {
    key: "history",
    label: "Refunds issued",
  },
  {
    key: "offline",
    label: "Record cash payment",
  },
];
function Ur(e) {
  return `$${((e || 0) / 100).toFixed(2)}`;
}
const Z =
  "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]";
const Q = "block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1";
function Wr(e) {
  let { status: n } = e,
    r =
      {
        paid: "bg-[#6cc255]/15 text-[#6cc255]",
        partially_refunded: "bg-amber-500/15 text-amber-400",
        refunded: "bg-slate-700/40 text-slate-300",
        cancelled: "bg-slate-800 text-slate-500",
        open: "bg-amber-500/15 text-amber-400",
        reviewing: "bg-blue-500/15 text-blue-400",
        approved: "bg-[#6cc255]/15 text-[#6cc255]",
        declined: "bg-red-500/15 text-red-400",
        resolved: "bg-slate-700/40 text-slate-300",
      }[n] || "bg-slate-800 text-slate-400";
  let i = `px-2.5 py-1 rounded-full text-3xs font-extrabold uppercase tracking-wider ${r}`,
    a = String(n || ""),
    o;
  {
    let e = /_/g;
    o = a.replace(e, " ");
  }
  return <span className={i}>{o}</span>;
}
function Gr(e) {
  let { label: n, value: r, icon: Ci_, tone: a } = e,
    o = a === undefined ? "text-white" : a;
  let u = `text-2xl font-extrabold mt-1 ${o}`;
  return (
    <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
      <div className="flex items-center justify-between">
        <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">{n}</span>
        <Ci_ className="w-3.5 h-3.5 text-[#6cc255]" />
      </div>
      <p className={u}>{r}</p>
    </div>
  );
}
function RefundForm({ purchase: e, requestId: t = null, onDone: n, onError: r }) {
  let i = refundableCents(e),
    [a, o] = useState(() => (e.kind === "package" ? "booking_cancel_early" : "bundle_unused")),
    s = suggestedRefund(e, e.kind === "package" ? "booking_cancel_early" : "bundle_unused"),
    [c, l] = useState((s.amountCents / 100).toFixed(2)),
    [u, d] = useState(String(s.credits || 0)),
    [f, p] = useState(() => paymentMethodOf(e)),
    [m, h] = useState(""),
    [g, _] = useState(s.note),
    [v, y] = useState(null),
    [b, x] = useState(null),
    [S, C] = useState(true),
    [w, T] = useState(true),
    [D, O] = useState(false),
    k = REFUND_REASONS_BY_CODE[a],
    A = REFUND_METHODS_BY_VALUE[f],
    j = isOfflineMethod(f),
    M = Math.round((Number(c) || 0) * 100),
    N = i > 0 && M >= i,
    P = (t) => {
      o(t);
      let n = suggestedRefund(e, t);
      l((n.amountCents / 100).toFixed(2));
      d(String(n.credits || 0));
      _(n.note);
      p(n.credits > 0 && n.amountCents === 0 ? "credits" : paymentMethodOf(e));
    };
  return (
    <form
      onSubmit={async (i) => {
        i.preventDefault();
        O(true);
        r("");
        try {
          let { refund: r, purchase: i } = await issueRefund({
            purchaseId: e.id,
            amountCents: M,
            credits: Number(u) || 0,
            method: f,
            reasonCode: a,
            reason: g,
            reference: m,
            revokeAccess: v,
            reverseCredits: b,
            notifyCustomer: S,
            recordInFinance: w,
            requestId: t,
          });
          n({
            refund: r,
            purchase: i,
          });
        } catch (e) {
          r(e.message || "Could not issue the refund");
        } finally {
          O(false);
        }
      }}
      className="mt-4 pt-4 border-t border-slate-800 space-y-4"
    >
      <div>
        <label className={Q}>Situation</label>
        <select value={a} onChange={(e) => P(e.target.value)} className={`${Z} cursor-pointer`}>
          {REFUND_REASONS.map((e) => (
            <option key={e.code} value={e.code}>
              {e.label}
              {e.percent !== null && e.percent > 0 ? ` — ${e.percent}%` : ""}
            </option>
          ))}
        </select>
        {k?.summary && (
          <p className="text-2xs text-slate-500 mt-1.5 leading-relaxed">
            {k.section !== "—" && <span className="text-[#6cc255] font-bold">§{k.section} </span>}
            {k.summary}
          </p>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={Q}>Refund amount ($)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max={(i / 100).toFixed(2)}
            value={c}
            onChange={(e) => l(e.target.value)}
            className={Z}
          />
          <p className="text-3xs text-slate-500 mt-1">
            {Ur(i)}
            {" still refundable"}
          </p>
        </div>
        <div>
          <label className={Q}>Method</label>
          <select value={f} onChange={(e) => p(e.target.value)} className={`${Z} cursor-pointer`}>
            {REFUND_METHODS.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </select>
          <p className="text-3xs text-slate-500 mt-1">
            {j ? "Recorded only — you hand the money over" : "Reversed through Stripe now"}
          </p>
        </div>
        <div>
          <label className={Q}>Credits to grant</label>
          <input type="number" min="0" value={u} onChange={(e) => d(e.target.value)} className={Z} />
          <p className="text-3xs text-slate-500 mt-1">Universal downloads, never expire</p>
        </div>
      </div>
      {j && (
        <div>
          <label className={Q}>{A?.referenceLabel || "Reference"}</label>
          <input
            type="text"
            value={m}
            onChange={(e) => h(e.target.value)}
            placeholder="Receipt number, check number, confirmation…"
            className={Z}
          />
          <p className="text-3xs text-slate-500 mt-1">
            Stripe leaves its own trail; an off-platform refund has only this one, so write down whatever
            proves it happened.
          </p>
        </div>
      )}
      <div>
        <label className={Q}>Note (goes on the record, and into the customer email)</label>
        <input type="text" value={g} onChange={(e) => _(e.target.value)} className={Z} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={v === null ? N : v}
            onChange={(e) => y(e.target.checked)}
            className="accent-[#6cc255] cursor-pointer"
          />
          Revoke downloads bought with this order
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={b === null ? N : b}
            onChange={(e) => x(e.target.checked)}
            className="accent-[#6cc255] cursor-pointer"
          />
          Take back unspent credits this order granted
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={S}
            onChange={(e) => C(e.target.checked)}
            className="accent-[#6cc255] cursor-pointer"
          />
          Email the customer
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={w}
            onChange={(e) => T(e.target.checked)}
            className="accent-[#6cc255] cursor-pointer"
          />
          Log an expense in Finance
        </label>
      </div>
      {!j && !e.stripe_payment_intent && (
        <p className="text-2xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 flex gap-2">
          <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          This order has no Stripe payment to reverse — it was taken{" "}
          {e.payment_method === "stripe"
            ? "outside Stripe"
            : `in ${refundReasonLabel(e.payment_method).toLowerCase()}`}
          . Pick a cash or transfer method instead.
        </p>
      )}
      <div className="flex items-center justify-end gap-3">
        <p className="text-2xs text-slate-500 mr-auto">
          {M > 0 ? `${Ur(M)} back` : "No money returned"}
          {Number(u) > 0 ? ` · ${u} credit${Number(u) === 1 ? "" : "s"} granted` : ""}
        </p>
        <button
          type="submit"
          disabled={D || (!M && !Number(u))}
          className="px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
        >
          {D ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />}
          {D ? "Working…" : j ? "Record refund" : "Refund via Stripe"}
        </button>
      </div>
    </form>
  );
}
function OfflinePaymentForm({ galleries: e, onDone: t, onError: n }) {
  let [r, i] = useState({
      amount: "",
      paymentMethod: "cash",
      kind: "credits",
      productName: "",
      email: "",
      customerName: "",
      credits: "",
      galleryId: "",
      reference: "",
      note: "",
    }),
    [a, o] = useState(false),
    s = (e) => (t) =>
      i((n) => ({
        ...n,
        [e]: t.target.value,
      }));
  return (
    <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
      <h2 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
        <Banknote className="w-4 h-4 text-[#6cc255]" />
        {" Record a payment taken outside Stripe"}
      </h2>
      <p className="text-2xs text-slate-500 mb-5 leading-relaxed max-w-2xl">
        Cash at a game, a check in the mail, a Venmo transfer. Logging it here creates a real order — which
        means it shows in Finance, the buyer gets a permanent download link, and if they ask for their money
        back later you refund it from the Orders tab like any other sale.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          o(true);
          n("");
          try {
            let { purchase: e } = await recordOfflinePayment({
              ...r,
              credits: Number(r.credits) || 0,
              galleryId: r.galleryId || null,
            });
            i((e) => ({
              ...e,
              amount: "",
              credits: "",
              reference: "",
              note: "",
            }));
            t(e);
          } catch (e) {
            n(e.message || "Could not record the payment");
          } finally {
            o(false);
          }
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={Q}>Amount collected ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={r.amount}
              onChange={s("amount")}
              className={Z}
            />
          </div>
          <div>
            <label className={Q}>Paid by</label>
            <select value={r.paymentMethod} onChange={s("paymentMethod")} className={`${Z} cursor-pointer`}>
              {OFFLINE_PAYMENT_METHODS.map((e) => (
                <option key={e.value} value={e.value}>
                  {e.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={Q}>What was sold</label>
            <select value={r.kind} onChange={s("kind")} className={`${Z} cursor-pointer`}>
              <option value="credits">Download credits</option>
              <option value="package">Session package</option>
              <option value="photos">Photos</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={Q}>Customer name</label>
            <input type="text" value={r.customerName} onChange={s("customerName")} className={Z} />
          </div>
          <div>
            <label className={Q}>Customer email</label>
            <input
              type="email"
              value={r.email}
              onChange={s("email")}
              placeholder="For their download link"
              className={Z}
            />
          </div>
          <div>
            <label className={Q}>Download credits included</label>
            <input
              type="number"
              min="0"
              value={r.credits}
              onChange={s("credits")}
              placeholder="0"
              className={Z}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={Q}>Description</label>
            <input
              type="text"
              value={r.productName}
              onChange={s("productName")}
              placeholder="e.g. Pro Bundle — paid at the game"
              className={Z}
            />
          </div>
          <div>
            <label className={Q}>Gallery (optional)</label>
            <select value={r.galleryId} onChange={s("galleryId")} className={`${Z} cursor-pointer`}>
              <option value="">None</option>
              {e.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={Q}>Reference</label>
            <input
              type="text"
              value={r.reference}
              onChange={s("reference")}
              placeholder="Receipt / check number"
              className={Z}
            />
          </div>
        </div>
        <div>
          <label className={Q}>Note</label>
          <input type="text" value={r.note} onChange={s("note")} placeholder="Optional" className={Z} />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={a}
            className="px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60"
          >
            {a ? "Recording…" : "Record payment"}
          </button>
        </div>
      </form>
    </div>
  );
}
function RefundsPanel({ galleries: e = [], onBack: t }) {
  let [n, r] = useState({
      purchases: [],
      refunds: [],
      requests: [],
      totals: {},
      stripeReady: true,
    }),
    [i, a] = useState(false),
    [o, s] = useState(""),
    [c, l] = useState(""),
    [u, d] = useState("orders"),
    [f, p] = useState(""),
    [m, h] = useState(""),
    [g, _] = useState("all"),
    [v, y] = useState(null),
    [x, S] = useState({}),
    [C, w] = useState(null),
    [T, E] = useState(null),
    D = useCallback(async () => {
      a(true);
      s("");
      try {
        let e = await listRefundsConsole({
          query: m,
          status: g,
        });
        r(e);
      } catch (e) {
        s(e.message || "Could not load refunds");
      } finally {
        a(false);
      }
    }, [m, g]);
  useEffect(() => {
    (async () => {
      await D();
    })();
  }, [D]);
  useEffect(() => {
    let e = setTimeout(() => h(f.trim()), 350);
    return () => clearTimeout(e);
  }, [f]);
  let { purchases: O, refunds: k, requests: j, totals: M } = n,
    N = (e) => {
      d("orders");
      _("all");
      p(e);
      y(e);
    },
    P = ({ refund: e }) => {
      y(null);
      l(
        e?.amount_cents
          ? `${Ur(e.amount_cents)} refunded by ${refundReasonLabel(e.method).toLowerCase()}.`
          : `${e?.credits_granted || 0} credits granted.`,
      );
      D();
    },
    I = async (e) => {
      E(e.id);
      s("");
      try {
        await refundCredits({
          purchaseId: e.id,
          credits: 10,
          reason: "Disputed Photo Quality",
        });
        l("10 universal download credits granted.");
        D();
      } catch (e) {
        s(e.message || "Could not grant credits");
      } finally {
        E(null);
      }
    },
    L = async (e, t) => {
      w(e.id);
      s("");
      try {
        await updateRefundRequest(e.id, t);
        D();
      } catch (e) {
        s(e.message || "Could not update the request");
      } finally {
        w(null);
      }
    };
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent mb-2 flex items-center gap-2">
            <Undo2 className="w-4 h-4" />
            {" Money"}
          </p>
          <h1 className="font-campus text-4xl sm:text-5xl text-cream leading-none">Refunds</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={D}
            className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-ink border border-cream/15 text-cream text-sm font-semibold hover:border-accent hover:text-accent cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {" Refresh"}
          </button>
          <button
            onClick={t}
            className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-cream/15 text-sm font-semibold text-cream/80 hover:border-accent hover:text-accent cursor-pointer transition-colors"
          >
            ← Galleries
          </button>
        </div>
      </div>
      {o && (
        <div className="p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-red-300 text-xs">{o}</div>
      )}
      {c && (
        <div className="p-3 rounded-xl border border-[#6cc255]/40 bg-[#6cc255]/10 text-[#6cc255] text-xs flex items-center justify-between gap-3">
          {c}
          <button onClick={() => l("")} className="text-slate-400 hover:text-white cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {n.stripeReady === false && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs flex gap-2">
          <TriangleAlert className="w-4 h-4 shrink-0" />
          Stripe isn't configured on this deploy, so card refunds can't be sent from here. Cash and transfer
          refunds still record normally.
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Gr label="Refunded" value={Ur(M.amount)} icon={Undo2} tone="text-red-400" />
        <Gr label="Cash / offline" value={Ur(M.offlineAmount)} icon={Banknote} />
        <Gr label="Credits granted" value={M.credits || 0} icon={Coins} />
        <Gr
          label="Open requests"
          value={M.openRequests || 0}
          icon={Receipt}
          tone={M.openRequests ? "text-amber-400" : "text-white"}
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap border-b border-slate-800 pb-3">
        {Hr.map((e) => (
          <button
            key={e.key}
            onClick={() => d(e.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${u === e.key ? "bg-[#6cc255] text-slate-950" : "bg-slate-800 text-slate-300 border border-slate-700 hover:text-[#6cc255]"}`}
          >
            {e.label}
            {e.key === "requests" && M.openRequests > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-4xs">
                {M.openRequests}
              </span>
            )}
          </button>
        ))}
      </div>
      {u === "orders" && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={f}
                onChange={(e) => p(e.target.value)}
                placeholder="Email, name, order id…"
                className="w-full pl-8 pr-3 py-2 bg-slate-900/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["all", "paid", "partially_refunded", "refunded"].map((e) => (
                <button
                  key={e}
                  onClick={() => _(e)}
                  className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${g === e ? "bg-[#6cc255] text-slate-950" : "bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-[#6cc255]"}`}
                >
                  {e.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>
          <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
            {i ? (
              <p className="text-xs text-slate-500">Loading…</p>
            ) : O.length === 0 ? (
              <p className="text-xs text-slate-500">No orders match.</p>
            ) : (
              <ul className="space-y-3">
                {O.map((e) => {
                  let t = refundableCents(e),
                    n = v === e.id;
                  return (
                    <li key={e.id} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-100">
                            {e.product_name || "Order"}
                            {e.payment_method !== "stripe" && (
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-800 text-4xs font-extrabold uppercase tracking-wider text-slate-300">
                                {refundReasonLabel(e.payment_method)}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400">
                            {e.customer_name ? `${e.customer_name} · ` : ""}
                            {e.email || "guest"}
                            {e.galleries?.title ? ` · ${e.galleries.title}` : ""}
                          </p>
                          <p className="text-3xs text-slate-600 mt-0.5 font-mono">{e.id}</p>
                        </div>
                        <div className="text-right">
                          <Wr status={e.status} />
                          <p className="text-sm font-bold text-white mt-1">{Ur(e.amount_total)}</p>
                          {e.refunded_amount_cents > 0 && (
                            <p className="text-3xs text-red-400">
                              −{Ur(e.refunded_amount_cents)}
                              {" refunded"}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-400 mt-3">
                        <p>
                          <span className="text-slate-500">Paid:</span>{" "}
                          {formatDate(e.paid_at || e.created_at)}
                        </p>
                        <p>
                          <span className="text-slate-500">Type:</span> {e.kind}
                        </p>
                        <p>
                          <span className="text-slate-500">Credits:</span> {e.credits_used || 0}/
                          {e.credits_granted || 0}
                          {" used"}
                        </p>
                        <p>
                          <span className="text-slate-500">Refundable:</span> {Ur(t)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-3">
                        <button
                          type="button"
                          onClick={() => y(n ? null : e.id)}
                          disabled={t <= 0 && e.status === "refunded"}
                          className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {n ? "Cancel" : "Refund…"}
                        </button>
                        <button
                          type="button"
                          onClick={() => I(e)}
                          disabled={T === e.id}
                          title="Photo quality dispute — grant 10 universal credits (Refund Policy §6)"
                          className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer disabled:opacity-40 flex items-center gap-1.5"
                        >
                          <HandCoins className="w-3.5 h-3.5" />
                          {T === e.id ? "Granting…" : "Grant 10 credits"}
                        </button>
                        {e.refund_notes && (
                          <span className="text-3xs text-slate-500 ml-auto italic">{e.refund_notes}</span>
                        )}
                      </div>
                      {n && <RefundForm purchase={e} onDone={P} onError={s} />}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
      {u === "requests" && (
        <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
          {i ? (
            <p className="text-xs text-slate-500">Loading…</p>
          ) : j.length === 0 ? (
            <p className="text-xs text-slate-500">No refund requests yet.</p>
          ) : (
            <ul className="space-y-3">
              {j.map((e) => (
                <li key={e.id} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-100">{e.customer_name || e.email}</p>
                      <p className="text-xs text-slate-400">
                        {refundMethodLabel(e.reason_code)}
                        {" · wants a "}
                        {e.preferred_outcome}
                      </p>
                    </div>
                    <Wr status={e.status} />
                  </div>
                  {e.details && (
                    <p className="text-xs text-slate-300 bg-slate-950/40 border border-slate-800 rounded-lg p-3 whitespace-pre-wrap">
                      {e.details}
                    </p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-400">
                    <p>
                      <span className="text-slate-500">Filed:</span> {formatDate(e.created_at)}
                    </p>
                    {e.purchases && (
                      <>
                        <p>
                          <span className="text-slate-500">Order:</span> {e.purchases.product_name}
                        </p>
                        <p>
                          <span className="text-slate-500">Paid:</span> {Ur(e.purchases.amount_total)}
                        </p>
                        <p>
                          <span className="text-slate-500">Via:</span>{" "}
                          {refundReasonLabel(e.purchases.payment_method)}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={e.status}
                      onChange={(t) =>
                        L(e, {
                          status: t.target.value,
                        })
                      }
                      disabled={C === e.id}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-[#6cc255] cursor-pointer"
                    >
                      {REFUND_REQUEST_STATUSES.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                    {e.purchase_id && (
                      <>
                        <button
                          type="button"
                          onClick={() => N(e.purchase_id)}
                          className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer"
                        >
                          Refund this order →
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            S((t) => ({
                              ...t,
                              [e.id]:
                                "We reviewed the order and the request does not meet the refund policy. The photos were delivered and the purchase was used as expected, so we are unable to approve a refund for this case.",
                            }));
                            window.open(
                              `${window.location.origin}/purchases/${e.purchase_id}`,
                              "_blank",
                              "noopener,noreferrer",
                            );
                          }}
                          className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer"
                        >
                          Test user problem
                        </button>
                      </>
                    )}
                  </div>
                  <div className="flex items-start gap-2 pt-1 border-t border-slate-800">
                    <textarea
                      rows={2}
                      value={x[e.id] ?? (e.admin_notes || "")}
                      onChange={(t) =>
                        S((n) => ({
                          ...n,
                          [e.id]: t.target.value,
                        }))
                      }
                      placeholder="Notes, or a message to send back to the client…"
                      className="flex-1 mt-2 px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] resize-none"
                    />
                    <div className="mt-2 flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          L(e, {
                            adminNotes: x[e.id] ?? e.admin_notes,
                          })
                        }
                        disabled={C === e.id}
                        className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-2xs font-bold rounded-lg cursor-pointer disabled:opacity-40"
                      >
                        Save note
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          L(e, {
                            adminNotes: x[e.id] ?? e.admin_notes,
                            reply: x[e.id] ?? e.admin_notes,
                          })
                        }
                        disabled={C === e.id || !(x[e.id] ?? e.admin_notes ?? "").trim()}
                        className="px-3 py-1.5 bg-[#6cc255] text-slate-950 text-2xs font-bold rounded-lg cursor-pointer disabled:opacity-40"
                      >
                        Email reply
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {u === "history" && (
        <div className="p-4 sm:p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
          {i ? (
            <p className="text-xs text-slate-500">Loading…</p>
          ) : k.length === 0 ? (
            <p className="text-xs text-slate-500">Nothing refunded yet.</p>
          ) : (
            <ul className="space-y-2">
              {k.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-800"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-200 truncate">
                      {e.purchases?.product_name || "Order"}
                      <span className="ml-2 text-3xs font-bold uppercase tracking-wider text-slate-500">
                        {refundReasonLabel(e.method)}
                      </span>
                      {e.reference && (
                        <span className="ml-2 text-3xs text-slate-600 font-mono">{e.reference}</span>
                      )}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {formatDate(e.created_at)}
                      {" · "}
                      {e.email || "guest"}
                      {" · "}
                      {e.reason || refundMethodLabel(e.reason_code)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {e.amount_cents > 0 && (
                      <p className="text-sm font-bold text-red-400">−{Ur(e.amount_cents)}</p>
                    )}
                    {e.credits_granted > 0 && (
                      <p className="text-2xs font-bold text-[#6cc255]">
                        +{e.credits_granted}
                        {" credits"}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {u === "offline" && (
        <OfflinePaymentForm
          galleries={e}
          onError={s}
          onDone={(e) => {
            l(
              `Recorded ${Ur(e.amount_total)} — order ${e.id.slice(0, 8)}… is now refundable from the Orders tab.`,
            );
            D();
          }}
        />
      )}
    </section>
  );
}
function Yr(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) : "Offline";
}
function Xr(e) {
  if (!e) return "";
  let t = new Date(e),
    n = (e) => String(e).padStart(2, "0");
  return `${t.getFullYear()}-${n(t.getMonth() + 1)}-${n(t.getDate())}T${n(t.getHours())}:${n(t.getMinutes())}`;
}
const Zr = {
  enabled: false,
  launchDate: "",
  individualPhoto: "2.00",
  earlyBird: "25.00",
  standard: "35.00",
  postPromo: "",
  windowDays: "7",
  bannerImageUrl: "",
  promoDescription: "",
  promoIncludes: "",
};
const Qr = "rounded-3xl border border-cream/10 bg-ink-soft/60";
const $r = "p-4 sm:p-5 rounded-2xl border border-cream/10 bg-ink/50 space-y-3";
const ei = "block text-sm font-semibold text-cream/80 mb-1.5";
const ti =
  "min-h-11 py-2.5 bg-ink border border-cream/15 rounded-xl text-base sm:text-sm text-cream placeholder-cream/30 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 transition-colors";
const $ = `w-full px-4 ${ti}`;
const ni = `w-full pl-4 pr-9 ${ti}`;
const ri =
  "min-h-11 pl-4 pr-9 bg-ink border border-cream/15 rounded-xl text-sm text-cream focus:outline-none focus:border-accent cursor-pointer";
const ii =
  "inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-full bg-accent text-ink text-sm font-bold hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition";
const ai =
  "inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full border border-cream/15 bg-ink text-cream text-sm font-semibold hover:border-accent hover:text-accent disabled:opacity-50 cursor-pointer transition-colors";
const oi = "p-4 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm";
const si = [
  {
    key: "Details",
    label: "Details",
    icon: Info,
  },
  {
    key: "Photos",
    label: "Photos & media",
    icon: Images,
  },
  {
    key: "Design",
    label: "Design",
    icon: Palette,
  },
  {
    key: "Protection",
    label: "Protection",
    icon: ShieldCheck,
  },
  {
    key: "Promotions",
    label: "Promotions",
    icon: Megaphone,
  },
  {
    key: "Setup",
    label: "Sharing & setup",
    icon: Settings2,
  },
];
const ci = ["all", "pending", "confirmed", "completed", "cancelled"];
const li = {
  pending: "bg-amber-400/15 text-amber-300",
  confirmed: "bg-sky-400/15 text-sky-300",
  completed: "bg-accent/15 text-accent",
  cancelled: "bg-red-500/15 text-red-300",
};
const ui = {
  accent: "border-accent/40 bg-accent/15 text-accent",
  sky: "border-sky-400/40 bg-sky-400/15 text-sky-300",
  green: "border-green-400/40 bg-green-400/15 text-green-300",
  red: "border-red-400/40 bg-red-500/15 text-red-300",
};
function PageHeader(e) {
  let { eyebrow: n, title: r, description: i, actions: a } = e,
    o = n && <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent mb-2">{n}</p>;
  let c = i && <p className="mt-3 text-sm sm:text-base text-cream/60 max-w-2xl">{i}</p>;
  let u = a && <div className="flex flex-wrap gap-2 shrink-0">{a}</div>;
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="min-w-0">
        {o}
        <h1 className="font-campus text-4xl sm:text-5xl text-cream leading-none">{r}</h1>
        {c}
      </div>
      {u}
    </header>
  );
}
const fi = {
  accent: "bg-accent/15 text-accent",
  green: "bg-green-400/15 text-green-300",
  red: "bg-red-500/15 text-red-300",
  sky: "bg-sky-400/15 text-sky-300",
};
function StatCard(e) {
  let { label: n, value: r, icon: Ci_, tone: a, loading: o } = e,
    s = `w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 ${fi[a === undefined ? "accent" : a]}`;
  let u = o ? "—" : r;
  return (
    <div className={`${Qr} p-4 sm:p-5 flex items-center gap-3 sm:gap-4`}>
      <span className={s}>
        <Ci_ className="w-5 h-5 sm:w-6 sm:h-6" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl sm:text-3xl font-black text-cream leading-none tabular-nums">{u}</p>
        <p className="mt-1 text-sm text-cream/50 truncate">{n}</p>
      </div>
    </div>
  );
}
function FilterPills(e) {
  let { label: n, options: r, value: i, onChange: a } = e;
  let s;
  {
    let e = (e) => (
      <button
        key={e}
        type="button"
        onClick={() => a(e)}
        aria-pressed={i === e}
        className={`touch-exempt min-h-9 px-3.5 rounded-full text-sm font-semibold capitalize cursor-pointer transition-colors ${i === e ? "bg-cream text-ink" : "text-cream/60 hover:text-cream"}`}
      >
        {e}
      </button>
    );
    s = r.map(e);
  }
  return (
    <div role="group" aria-label={n} className="flex items-center gap-2 shrink-0">
      <span className="text-xs font-semibold uppercase tracking-wider text-cream/40">{n}</span>
      <div className="inline-flex p-1 rounded-full bg-ink border border-cream/10">{s}</div>
    </div>
  );
}
function TogglePill(e) {
  let { on: n, label: r, tone: i, offTone: a, title: o, onClick: s, className: c } = e,
    l = c === undefined ? "" : c,
    u = `inline-flex items-center justify-center gap-1.5 min-h-10 px-2 rounded-xl border text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${n ? ui[i] : a ? ui[a] : "border-cream/10 text-cream/50 hover:text-cream hover:border-cream/30"} ${l}`,
    d = `w-2 h-2 rounded-full shrink-0 ${n || a ? "bg-current" : "bg-cream/30"}`;
  return (
    <button type="button" title={o} aria-pressed={n} onClick={s} className={u}>
      <span className={d} />
      {r}
    </button>
  );
}
function AdminGalleryCard(e) {
  let { item: n, onOpen: r, onTogglePaid: i, onTogglePublic: a, onToggleStatus: o } = e,
    s = n.banner_image_url || n.cover_preview_url,
    c = n.claimed_by_email
      ? clientLabel({
          username: n.claimed_by_username,
          email: n.claimed_by_email,
        })
      : null;
  let l = c,
    u = `Edit ${n.title}`,
    d = s ? (
      <img
        src={s}
        alt=""
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    ) : (
      <div className="w-full h-full flex items-center justify-center">
        <Images className="w-10 h-10 text-cream/15" />
      </div>
    );
  let p = n.featured && (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-ink text-xs font-bold">
      <Star className="w-3.5 h-3.5 fill-current" />
      {" Featured"}
    </span>
  );
  let m = n.view_locked && (
    <span
      title="Password-locked — visitors need the viewing password"
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink/85 backdrop-blur text-amber-300 text-xs font-bold"
    >
      <Lock className="w-3.5 h-3.5" />
      {" Locked"}
    </span>
  );
  let _ = typeof n.photo_count == "number" && (
    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ink/85 backdrop-blur text-cream text-xs font-semibold">
      <Camera className="w-3.5 h-3.5" /> {n.photo_count}
    </span>
  );
  let b = n.session_date || n.created_at,
    x = formatDate(b);
  let C = l && (
    <>
      <span aria-hidden="true">·</span>
      <span
        title={`Claimed by ${l} (${n.claimed_by_email})`}
        className="inline-flex items-center gap-1 text-accent min-w-0"
      >
        <UserCheck className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{l}</span>
      </span>
    </>
  );
  let E = n.payment_status === "paid",
    O = n.payment_status === "paid" ? "Paid" : "Unpaid";
  let A = !!n.is_public,
    j = n.is_public ? "Public" : "Private";
  let N = n.status === "online",
    F = Yr(n.status);
  return (
    <article className="group flex flex-col rounded-3xl border border-cream/10 bg-ink-soft/60 overflow-hidden hover:border-accent/40 hover:shadow-[0_24px_60px_-24px_rgba(108,194,85,0.4)] transition">
      <button
        type="button"
        onClick={r}
        aria-label={u}
        className="touch-exempt relative block w-full aspect-video overflow-hidden bg-ink cursor-pointer"
      >
        {d}
        <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-1.5">
          {p}
          {m}
        </div>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent text-ink text-xs font-bold opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition pointer-coarse:hidden">
          <PencilLine className="w-3.5 h-3.5" />
          {" Edit"}
        </span>
        {_}
      </button>
      <div className="flex-1 flex flex-col gap-4 p-4 sm:p-5">
        <button type="button" onClick={r} className="touch-exempt text-left cursor-pointer">
          <h3 className="text-lg font-bold text-cream leading-snug line-clamp-2 group-hover:text-accent transition-colors">
            {n.title}
          </h3>
          <p className="mt-1 text-sm text-cream/50 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{x}</span>
            {C}
          </p>
        </button>
        <div className="mt-auto grid grid-cols-3 gap-2">
          <TogglePill on={E} label={O} tone="accent" title="Mark this gallery paid or unpaid" onClick={i} />
          <TogglePill
            on={A}
            label={j}
            tone="sky"
            title="Shows on the public All Galleries page"
            onClick={a}
          />
          <TogglePill
            on={N}
            label={F}
            tone="green"
            offTone="red"
            title="Whether the claimed client currently has access"
            onClick={o}
          />
        </div>
      </div>
    </article>
  );
}
function AdminDashboard() {
  useSEO({
    title: "Admin",
    path: "/admin",
    noindex: true,
  });
  let { user: e, signIn: t } = useAuth(),
    [r, i] = useState(""),
    [a, o] = useState(""),
    [s, u] = useState(""),
    [f, m] = useState(false),
    [h, b] = useState("dashboard"),
    [x, C] = useState("Details"),
    [w, D] = useState([]),
    [k, M] = useState(false),
    [N, F] = useState(""),
    [I, L] = useState(""),
    [R, ne] = useState(""),
    [ie, se] = useState(""),
    [le, pe] = useState(""),
    [me, he] = useState(""),
    [ge, _e] = useState("auto"),
    [ve, ye] = useState(""),
    [xe, we] = useState(""),
    [Ee, De] = useState({
      galleryTypes: [],
      teamNames: [],
    }),
    [V, je] = useState(false),
    [U, W] = useState(null),
    [Me, Ie] = useState([]),
    [Le, Re] = useState(false),
    [ze, He] = useState(""),
    [Ue, We] = useState(null),
    [Ge, Je] = useState(null),
    [Ze, Qe] = useState(""),
    [et, tt] = useState("all"),
    [rt, at] = useState("all"),
    [ot, st] = useState("all"),
    [ct, lt] = useState(null),
    [ut, dt] = useState(false),
    [ft, pt] = useState(false),
    [mt, ht] = useState(false),
    [gt, _t] = useState(false),
    [vt, yt] = useState(""),
    [bt, xt] = useState(""),
    [Tt, Et] = useState(false),
    [Dt, jt] = useState(null),
    [Mt, Nt] = useState(null),
    [K, Pt] = useState(Zr),
    [Ft, It] = useState(false),
    [Lt, Rt] = useState(null),
    [zt, Ht] = useState(null),
    [Wt, Gt] = useState(false),
    [Kt, qt] = useState(null),
    [Jt, Yt] = useState(false),
    [Xt, Zt] = useState(""),
    [Qt, $t] = useState(false),
    [en, tn] = useState(null),
    [q, an] = useState(false),
    [on, cn] = useState(false),
    [ln, un] = useState(false),
    dn = useRef(null),
    [fn, pn] = useState([]),
    [hn, gn] = useState(false),
    [_n, yn] = useState(""),
    [xn, wn] = useState("all"),
    [Tn, En] = useState({}),
    [Dn, On] = useState(null);
  useEffect(() => {
    window.scrollTo({
      top: 0,
    });
  }, [h]);
  useEffect(() => {
    if (!e) return;
    let t = false;
    return (
      (async () => {
        try {
          let e = await getGallerySuggestions();
          t ||
            De({
              galleryTypes: e.galleryTypes || [],
              teamNames: e.teamNames || [],
            });
        } catch {}
      })(),
      () => {
        t = true;
      }
    );
  }, [e]);
  useEffect(() => {
    if (!e || h !== "bookings") return;
    let t = false;
    return (
      (async () => {
        gn(true);
        yn("");
        try {
          let { bookings: e } = await listBookings();
          t || pn(e || []);
        } catch (e) {
          t || yn(e.message || "Could not load bookings");
        } finally {
          t || gn(false);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [e, h]);
  useEffect(() => {
    if (!e) return;
    let t = false;
    return (
      (async () => {
        M(true);
        F("");
        try {
          let { galleries: e } = await listGalleries({
            all: true,
          });
          t || D(e || []);
        } catch (e) {
          t || F(e.message || "Failed to load galleries");
        } finally {
          t || M(false);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [e]);
  let kn = useCallback(async (e) => {
      if (e) {
        Re(true);
        He("");
        try {
          let { photos: t } = await getGalleryPhotos(e);
          Ie(t || []);
        } catch (e) {
          He(e.message || "Failed to load photos");
        } finally {
          Re(false);
        }
      }
    }, []),
    An = async (e, t) => {
      if (!U?.id || e === t) return;
      let n = [...Me],
        [r] = n.splice(e, 1);
      n.splice(t, 0, r);
      Ie(n);
      try {
        let { photos: e } = await reorderPhotos(
          U.id,
          n.map((e) => e.id),
        );
        Ie(e || n);
      } catch (e) {
        He(e.message || "Could not save new photo order");
        kn(U.id);
      }
    },
    jn = async (e) => {
      if (U?.id && window.confirm("Delete this photo permanently? This cannot be undone.")) {
        Je(e);
        He("");
        try {
          await deletePhoto(e);
          Ie((t) => t.filter((t) => t.id !== e));
          D((e) =>
            e.map((e) =>
              e.id === U.id
                ? {
                    ...e,
                    photo_count: Math.max(0, (e.photo_count || 0) - 1),
                  }
                : e,
            ),
          );
        } catch (e) {
          He(e.message || "Could not delete photo");
        } finally {
          Je(null);
        }
      }
    },
    Mn = async (e) => {
      e.preventDefault();
      m(true);
      u("");
      try {
        let { error: e } = await t(r, a);
        if (e) throw e;
      } catch (e) {
        u(e.message || "Sign-in failed");
      } finally {
        m(false);
      }
    },
    Nn = () => {
      L("");
      ne("");
      se("");
      pe("");
      he("");
      _e("auto");
      ye("");
      we("");
    },
    Pn = async (e) => {
      if ((e.preventDefault(), F(""), ge === "manual" && !bn(ve))) {
        F("Enter a gallery address, or switch to Auto.");
        return;
      }
      if (ge === "id" && !xe.trim()) {
        F("A private ID gallery needs a viewing password.");
        return;
      }
      je(true);
      try {
        let { gallery: e } = await createGallery({
          title: I || "Untitled Gallery",
          session_date: R || null,
          gallery_type: ie || null,
          description: le || null,
          team_name: me || null,
          slug_mode: ge,
          ...(ge === "manual"
            ? {
                slug: bn(ve),
              }
            : {}),
          view_password: xe.trim() || null,
          status: "offline",
        });
        D((t) => [e, ...t]);
        De((e) => ({
          galleryTypes: ie && !e.galleryTypes.includes(ie) ? [ie, ...e.galleryTypes] : e.galleryTypes,
          teamNames: me && !e.teamNames.includes(me) ? [me, ...e.teamNames] : e.teamNames,
        }));
        b("dashboard");
        Nn();
      } catch (e) {
        F(e.message || "Could not create gallery");
      } finally {
        je(false);
      }
    },
    Fn = async (e) => {
      W({
        ...e,
        title: e.title,
        date: e.session_date || "",
        status: Yr(e.status),
      });
      b("edit");
      C("Details");
      dt(false);
      yt(e.claimed_by_email || "");
      xt("");
      jt(null);
      Nt(null);
      Pt(Zr);
      Rt(null);
      Ht(null);
      qt(null);
      Zt("");
      tn(null);
      an(false);
      cn(false);
      In(e.id);
      await kn(e.id);
    },
    In = async (e) => {
      try {
        let { settings: t } = await getPricingSettings(e);
        if (t) {
          Nt(t);
          Pt({
            enabled: t.enabled !== false,
            launchDate: Xr(t.launch_date),
            individualPhoto: (t.individual_photo_cents / 100).toFixed(2),
            earlyBird: (t.early_bird_price_cents / 100).toFixed(2),
            standard: (t.standard_price_cents / 100).toFixed(2),
            postPromo: t.post_promo_price_cents == null ? "" : (t.post_promo_price_cents / 100).toFixed(2),
            windowDays: String(t.standard_price_window_days),
            bannerImageUrl: t.banner_image_url || "",
            promoDescription: t.promo_description || "",
            promoIncludes: (t.promo_includes || []).join("\n"),
          });
          let { count: n } = await getPreRegistrationCount(e);
          Ht(n);
        }
      } catch {}
    },
    Ln = useRef(false);
  useEffect(() => {
    if (Ln.current || k || !w.length) return;
    let e = new URLSearchParams(window.location.search),
      t = e.get("gallery");
    if (!t) return;
    Ln.current = true;
    let n = w.find((e) => e.id === t || e.slug === t);
    Promise.resolve().then(async () => {
      if (!n) {
        F(`No gallery matching “${t}”.`);
        return;
      }
      await Fn(n);
      let r = e.get("tab");
      r && C(r);
    });
  }, [w, k]);
  let Rn = async (e) => {
      if ((e.preventDefault(), !U?.id)) return;
      let t = U.slug_mode || "auto";
      if (t === "id" && !String(U.view_password || "").trim()) {
        F("A private ID gallery needs a viewing password.");
        return;
      }
      je(true);
      F("");
      try {
        let { gallery: e } = await updateGallery(U.id, {
          title: U.title,
          slug: U.slug,
          slug_mode: t,
          session_date: U.date || null,
          status: String(U.status).toLowerCase(),
          gallery_type: U.gallery_type || U.galleryType,
          team_name: U.team_name || U.teamName,
          access_pin: U.access_pin || U.accessPin,
          view_password: U.view_password ?? null,
          description: U.description,
          download_limit: U.download_limit ?? null,
        });
        D((t) => t.map((t) => (t.id === e.id ? e : t)));
        b("dashboard");
      } catch (e) {
        F(e.message || "Could not save gallery");
      } finally {
        je(false);
      }
    },
    zn = async (e) => {
      let t = w.find((t) => t.id === e);
      if (!t) return;
      let n = t.status === "online" ? "offline" : "online";
      try {
        let { gallery: t } = await updateGallery(e, {
          status: n,
        });
        D((n) => n.map((n) => (n.id === e ? t : n)));
        U?.id === e &&
          W({
            ...U,
            status: Yr(n),
            ...t,
          });
      } catch (e) {
        F(e.message || "Could not update status");
      }
    },
    Bn = async () => {
      if (U?.id) {
        ht(true);
        F("");
        try {
          await deleteGallery(U.id);
          D((e) => e.filter((e) => e.id !== U.id));
          b("dashboard");
          W(null);
          dt(false);
        } catch (e) {
          F(e.message || "Could not delete gallery");
        } finally {
          ht(false);
        }
      }
    },
    Vn = async (e) => {
      if (U?.id)
        try {
          let { gallery: t } = await updateGallery(U.id, {
            cover_preview_url: e.preview_url,
          });
          W((e) => ({
            ...e,
            ...t,
          }));
          D((e) =>
            e.map((e) =>
              e.id === t.id
                ? {
                    ...e,
                    ...t,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not set cover photo");
        }
    },
    Hn = async ({ urls: e, positions: t }) => {
      if (U?.id)
        try {
          let { gallery: n } = await updateGallery(U.id, {
            hero_photo_urls: e,
            hero_photo_positions: t,
          });
          W((e) => ({
            ...e,
            ...n,
          }));
          D((e) =>
            e.map((e) =>
              e.id === n.id
                ? {
                    ...e,
                    ...n,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not set hero images");
        }
    },
    Un = async (e) => {
      if (U?.id)
        try {
          let { gallery: t } = await updateGallery(U.id, {
            hero_effect: e,
          });
          W((e) => ({
            ...e,
            ...t,
          }));
          D((e) =>
            e.map((e) =>
              e.id === t.id
                ? {
                    ...e,
                    ...t,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not set hero effect");
        }
    },
    Wn = async (e) => {
      if (U?.id)
        try {
          let { gallery: t } = await updateGallery(U.id, {
            design_preset: e,
          });
          W((e) => ({
            ...e,
            ...t,
          }));
          D((e) =>
            e.map((e) =>
              e.id === t.id
                ? {
                    ...e,
                    ...t,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not set look & feel preset");
        }
    },
    Gn = (e) => {
      if (!U?.id) return;
      let t = U.id;
      W((t) => ({
        ...t,
        ...e,
      }));
      un(true);
      clearTimeout(dn.current);
      dn.current = setTimeout(async () => {
        try {
          let { gallery: n } = await updateGallery(t, e);
          W((e) =>
            e?.id === n.id
              ? {
                  ...e,
                  ...n,
                }
              : e,
          );
          D((e) =>
            e.map((e) =>
              e.id === n.id
                ? {
                    ...e,
                    ...n,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not save watermark settings");
        } finally {
          un(false);
        }
      }, 500);
    },
    Kn = async (e) => {
      if (U?.id)
        try {
          let { gallery: t } = await updateGallery(U.id, {
            design_palette: e,
          });
          W((e) => ({
            ...e,
            ...t,
          }));
          D((e) =>
            e.map((e) =>
              e.id === t.id
                ? {
                    ...e,
                    ...t,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not set color palette");
        }
    },
    qn = async (e) => {
      if (U?.id)
        try {
          let { gallery: t } = await updateGallery(U.id, {
            layout: e,
          });
          W((e) => ({
            ...e,
            ...t,
          }));
          D((e) =>
            e.map((e) =>
              e.id === t.id
                ? {
                    ...e,
                    ...t,
                  }
                : e,
            ),
          );
        } catch (e) {
          F(e.message || "Could not set layout");
        }
    },
    Jn = async () => {
      if (U?.id)
        try {
          let { gallery: e } = await updateGallery(U.id, {
            featured: !U.featured,
          });
          W((t) => ({
            ...t,
            ...e,
          }));
          D((t) =>
            t.map((t) =>
              t.id === e.id
                ? {
                    ...t,
                    ...e,
                  }
                : t,
            ),
          );
        } catch (e) {
          F(e.message || "Could not update featured status");
        }
    },
    Yn = async (e) => {
      let t = w.find((t) => t.id === e);
      if (t)
        try {
          let { gallery: n } = await updateGallery(e, {
            is_public: !t.is_public,
          });
          D((t) => t.map((t) => (t.id === e ? n : t)));
          U?.id === e &&
            W((e) => ({
              ...e,
              ...n,
            }));
        } catch (e) {
          F(e.message || "Could not update public visibility");
        }
    },
    Xn = async (e) => {
      let t = w.find((t) => t.id === e);
      if (!t) return;
      let n = t.payment_status === "paid" ? "unpaid" : "paid";
      try {
        let { gallery: t } = await updateGallery(e, {
          payment_status: n,
        });
        D((n) => n.map((n) => (n.id === e ? t : n)));
        U?.id === e &&
          W((e) => ({
            ...e,
            ...t,
          }));
      } catch (e) {
        F(e.message || "Could not update payment status");
      }
    },
    Zn = async () => {
      if (U?.id) {
        _t(true);
        try {
          let { gallery: e } = await regenerateGalleryPin(U.id);
          W((t) => ({
            ...t,
            ...e,
          }));
          D((t) =>
            t.map((t) =>
              t.id === e.id
                ? {
                    ...t,
                    ...e,
                  }
                : t,
            ),
          );
        } catch (e) {
          F(e.message || "Could not generate PIN");
        } finally {
          _t(false);
        }
      }
    },
    Qn = async () => {
      if (!(!U?.id || !vt.trim())) {
        Et(true);
        jt(null);
        try {
          let { skipped: e } = await notifyGalleryReady(U.id, {
            email: vt.trim(),
            message: bt.trim(),
          });
          jt(
            e
              ? {
                  type: "warn",
                  text: "Email sending isn’t configured in this environment — nothing was actually sent.",
                }
              : {
                  type: "ok",
                  text: `Sent to ${vt.trim()}.`,
                },
          );
        } catch (e) {
          jt({
            type: "error",
            text: e.message || "Could not send the email",
          });
        } finally {
          Et(false);
        }
      }
    },
    $n = async () => {
      if (U?.id) {
        It(true);
        Rt(null);
        try {
          let { settings: e } = await savePricingSettings(U.id, {
            enabled: K.enabled,
            launch_date: K.launchDate ? new Date(K.launchDate).toISOString() : null,
            individual_photo_cents: Math.round(parseFloat(K.individualPhoto || "0") * 100),
            early_bird_price_cents: Math.round(parseFloat(K.earlyBird || "0") * 100),
            standard_price_cents: Math.round(parseFloat(K.standard || "0") * 100),
            post_promo_price_cents:
              K.postPromo.trim() === "" ? null : Math.round(parseFloat(K.postPromo) * 100),
            standard_price_window_days: Number(K.windowDays) || 7,
            promo_description: K.promoDescription,
            promo_includes: K.promoIncludes,
          });
          if (
            (Nt(e),
            Rt({
              type: "ok",
              text: "Saved.",
            }),
            zt == null)
          ) {
            let { count: e } = await getPreRegistrationCount(U.id);
            Ht(e);
          }
        } catch (e) {
          Rt({
            type: "error",
            text: e.message || "Could not save pricing",
          });
        } finally {
          It(false);
        }
      }
    },
    er = async (e) => {
      if (!U?.id) return;
      let t = e || "";
      Pt((e) => ({
        ...e,
        bannerImageUrl: t,
      }));
      an(false);
      $t(true);
      tn(null);
      try {
        let { settings: e } = await savePricingSettings(U.id, {
          banner_image_url: t || null,
        });
        Nt(e);
        D((t) =>
          t.map((t) =>
            t.id === U.id
              ? {
                  ...t,
                  banner_image_url: e.banner_image_url,
                }
              : t,
          ),
        );
        W((t) =>
          t && t.id === U.id
            ? {
                ...t,
                banner_image_url: e.banner_image_url,
              }
            : t,
        );
        tn({
          type: "ok",
          text: t ? "Card image saved." : "Card image removed.",
        });
      } catch (e) {
        tn({
          type: "error",
          text: e.message || "Could not save the card image",
        });
      } finally {
        $t(false);
      }
    },
    tr = async (e) => {
      let t = e.target.files?.[0];
      if (((e.target.value = ""), !(!t || !U?.id))) {
        Yt(true);
        Zt("");
        tn(null);
        try {
          let e = await compressForCard(t),
            n = await uploadGalleryImage(U.id, e);
          await er(n);
        } catch (e) {
          Zt(e.message || "Could not upload card image");
        } finally {
          Yt(false);
        }
      }
    },
    nr = async () => {
      if (!U?.slug) return;
      let e = `${window.location.origin}/galleries/${U.slug}`;
      try {
        await navigator.clipboard.writeText(e);
        cn(true);
        setTimeout(() => cn(false), 2e3);
      } catch {
        Rt({
          type: "error",
          text: `Copy failed — the link is ${e}`,
        });
      }
    },
    rr = async () => {
      if (U?.id) {
        Gt(true);
        qt(null);
        try {
          let e = await sendLaunchEmails(U.id);
          qt({
            type: "ok",
            text: `Sent ${e.sent}/${e.total}${e.failed ? ` — ${e.failed} failed` : ""}.`,
          });
        } catch (e) {
          qt({
            type: "error",
            text: e.message || "Could not send launch emails",
          });
        } finally {
          Gt(false);
        }
      }
    },
    ir = async () => {
      if (!U?.slug || !U?.access_pin) return;
      let e = `${window.location.origin}/galleries/${U.slug}?pin=${U.access_pin}`;
      try {
        await navigator.clipboard.writeText(e);
        pt(true);
        setTimeout(() => pt(false), 1500);
      } catch {}
    },
    X = async (e, t) => {
      try {
        let { booking: n } = await updateBookingStatus(e, t);
        pn((e) => e.map((e) => (e.id === n.id ? n : e)));
      } catch (e) {
        yn(e.message || "Could not update booking");
      }
    },
    ar = async (e) => {
      let t = (Tn[e] || "").trim();
      if (t) {
        On(e);
        yn("");
        try {
          let { booking: n } = await replyToBooking(e, t);
          pn((e) => e.map((e) => (e.id === n.id ? n : e)));
          En((t) => ({
            ...t,
            [e]: "",
          }));
        } catch (e) {
          yn(e.message || "Could not send reply");
        } finally {
          On(null);
        }
      }
    },
    or = async (e) => {
      try {
        await deleteBooking(e);
        pn((t) => t.filter((t) => t.id !== e));
      } catch (e) {
        yn(e.message || "Could not delete booking");
      }
    },
    sr = useMemo(() => (xn === "all" ? fn : fn.filter((e) => e.status === xn)), [fn, xn]),
    lr = useMemo(() => {
      let e = w.length,
        t = w.filter((e) => e.status === "online").length,
        n = w.reduce((e, t) => e + (t.photo_count || 0), 0);
      return {
        total: e,
        online: t,
        offline: e - t,
        photos: n,
      };
    }, [w]),
    ur = useMemo(
      () =>
        w.filter((e) => {
          let t = (e.title || "").toLowerCase().includes(Ze.toLowerCase()),
            n = et === "all" || e.status === et,
            r = rt === "all" || (rt === "public" ? !!e.is_public : !e.is_public),
            i = ot === "all" || (ot === "paid" ? e.payment_status === "paid" : e.payment_status !== "paid");
          return t && n && r && i;
        }),
      [w, Ze, et, rt, ot],
    ),
    dr = useMemo(
      () =>
        K.promoIncludes
          .split("\n")
          .map((e) => e.trim())
          .filter(Boolean),
      [K.promoIncludes],
    ),
    fr = useMemo(() => {
      let e = earlyBirdWindow(Mt),
        t = e.launch ? `${formatDate(e.launch)} at ${formatTime(e.launch)}` : "";
      switch (e.phase) {
        case "off":
          return {
            phase: e.phase,
            tone: "text-amber-400",
            label: "Promotion switched off",
            detail:
              "This gallery is on normal catalog pricing. The dates and prices below are kept for when you turn it back on.",
          };
        case "unscheduled":
          return {
            phase: e.phase,
            tone: "text-slate-400",
            label: "No launch date set",
            detail: "Normal catalog pricing applies. Any card image above is still used on the browse page.",
          };
        case "pre_launch":
          return {
            phase: e.phase,
            tone: "text-[#6cc255]",
            label:
              e.daysUntilLaunch === 0
                ? "Launches today"
                : `Launches in ${e.daysUntilLaunch} day${e.daysUntilLaunch === 1 ? "" : "s"}`,
            detail: `Pre-registered buyers get the early-bird price until ${t}. Everyone else pays the standard price for ${Mt.standard_price_window_days} days after that.`,
          };
        case "standard_window":
          return {
            phase: e.phase,
            tone: "text-[#6cc255]",
            label:
              e.daysLeftInWindow === 0
                ? "Standard window ends today"
                : `Standard window — ${e.daysLeftInWindow} day${e.daysLeftInWindow === 1 ? "" : "s"} left`,
            detail: `Launched ${t}. The full-gallery offer closes ${formatDate(e.windowEnd)}; the early-bird price is no longer available to anyone.`,
          };
        default:
          return {
            phase: e.phase,
            tone: "text-slate-500",
            label: "Window closed",
            detail:
              Mt.post_promo_price_cents == null
                ? `The full-gallery offer ended ${formatDate(e.windowEnd)}. Individual photos still sell at the per-photo price above — set an after-the-window price to keep selling the whole gallery.`
                : `The launch window ended ${formatDate(e.windowEnd)}. The full gallery still sells, at the everyday price below.`,
          };
      }
    }, [Mt]),
    pr = useMemo(
      () =>
        w.filter((e) => e.featured).sort((e, t) => (e.featured_order ?? 1 / 0) - (t.featured_order ?? 1 / 0)),
      [w],
    ),
    mr = async (e, t) => {
      if (e === t) return;
      let n = [...pr],
        [r] = n.splice(e, 1);
      n.splice(t, 0, r);
      let i = n.map((e) => e.id);
      D((e) => {
        let t = new Map(i.map((e, t) => [e, t]));
        return e.map((e) =>
          t.has(e.id)
            ? {
                ...e,
                featured_order: t.get(e.id),
              }
            : e,
        );
      });
      try {
        await saveFeaturedOrder(i);
      } catch (e) {
        F(e.message || "Could not save featured order");
        try {
          let { galleries: e } = await listGalleries({
            all: true,
          });
          D(e || []);
        } catch {}
      }
    };
  if (!e)
    return (
      <div className="touch-page w-full min-h-screen px-4 pt-24 pb-16 text-cream flex items-center justify-center relative overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] rounded-full bg-accent/10 blur-3xl pointer-events-none" />
        <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl border border-cream/10 bg-ink-soft/70 backdrop-blur-md shadow-2xl">
          <span className="w-14 h-14 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center mb-5">
            <ShieldCheck className="w-7 h-7 text-accent" />
          </span>
          <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent">EditGenlx Admin</p>
          <h1 className="font-campus text-4xl text-cream mt-2 leading-none">Restricted Access</h1>
          <p className="text-sm sm:text-base text-cream/60 mt-3">
            Sign in with an admin account to manage galleries, bookings and sales.
          </p>
          {s && (
            <div role="alert" className={`mt-5 ${oi}`}>
              {s}
            </div>
          )}
          <form onSubmit={Mn} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className={ei}>
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@editgenlx.com"
                value={r}
                onChange={(e) => i(e.target.value)}
                className={$}
              />
            </div>
            <div>
              <label htmlFor="admin-password" className={ei}>
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={a}
                onChange={(e) => o(e.target.value)}
                className={$}
              />
            </div>
            <button
              type="submit"
              disabled={f}
              className={`${ii} w-full min-h-12 text-base shadow-[0_0_24px_rgba(108,194,85,0.35)]`}
            >
              {f ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              {f ? "Signing in…" : "Open Control Panel"}
            </button>
          </form>
          <p className="mt-5 text-sm text-cream/50 text-center">
            Use 2-step sign-in or a passkey?{" "}
            <Link to={loginPath("/admin")} className="font-semibold text-accent hover:underline">
              Use the main sign-in page
            </Link>
          </p>
        </div>
      </div>
    );
  let hr = !!Ze || et !== "all" || rt !== "all" || ot !== "all";
  return (
    <div className="touch-page w-full min-h-screen text-cream pt-14 sm:pt-16">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10">
        <AdminSidebar
          current={h}
          onNavigate={b}
          counts={{
            dashboard: w.length,
          }}
        />
        <main className="min-w-0 pt-6 lg:pt-10 pb-16 sm:pb-20 space-y-8">
          {N && (
            <div role="alert" className={oi}>
              {N}
            </div>
          )}
          {h === "dashboard" && (
            <section className="space-y-6 sm:space-y-8">
              <PageHeader
                eyebrow="Control panel"
                title="Galleries"
                description="Every gallery you've shot. Open one to edit it, or flip paid, public and online right from its card."
                actions={
                  <button type="button" onClick={() => b("add")} className={ii}>
                    <Plus className="w-4 h-4" />
                    {" New gallery"}
                  </button>
                }
              />
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                <StatCard label="Galleries" value={lr.total} icon={Images} loading={k} />
                <StatCard label="Online" value={lr.online} icon={Wifi} tone="green" loading={k} />
                <StatCard label="Offline" value={lr.offline} icon={WifiOff} tone="red" loading={k} />
                <StatCard label="Photos" value={lr.photos} icon={Camera} tone="sky" loading={k} />
              </div>
              <div className={`${Qr} p-3 sm:p-4 space-y-3`}>
                <div className="relative">
                  <Search className="w-5 h-5 text-cream/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={Ze}
                    onChange={(e) => Qe(e.target.value)}
                    placeholder="Search galleries by name…"
                    aria-label="Search galleries"
                    className={`w-full pl-12 pr-4 ${ti}`}
                  />
                </div>
                <div className="flex gap-4 overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0 xl:flex-wrap pb-1 scrollbar-none">
                  <FilterPills
                    label="Status"
                    options={["all", "online", "offline"]}
                    value={et}
                    onChange={tt}
                  />
                  <FilterPills
                    label="Visibility"
                    options={["all", "public", "private"]}
                    value={rt}
                    onChange={at}
                  />
                  <FilterPills label="Payment" options={["all", "paid", "unpaid"]} value={ot} onChange={st} />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 -mb-2">
                <p className="text-sm text-cream/50" aria-live="polite">
                  {k
                    ? "Loading galleries…"
                    : hr
                      ? `${ur.length} of ${w.length} galleries`
                      : `${w.length} ${w.length === 1 ? "gallery" : "galleries"}`}
                </p>
                {hr && (
                  <button
                    type="button"
                    onClick={() => {
                      Qe("");
                      tt("all");
                      at("all");
                      st("all");
                    }}
                    className="px-2 text-sm font-semibold text-accent hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
              {pr.length > 1 && (
                <div className={`${Qr} p-4 sm:p-5`}>
                  <h2 className="flex items-center gap-2 text-base font-bold text-cream">
                    <Star className="w-4 h-4 text-amber-400 fill-current" />
                    {" Featured order"}
                  </h2>
                  <p className="text-sm text-cream/50 mt-1 mb-4">
                    Drag to reorder. This is the order on the homepage and the All Galleries page.
                  </p>
                  <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
                    {pr.map((e, t) => (
                      <div
                        key={e.id}
                        draggable
                        onDragStart={() => lt(t)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          ct !== null && ct !== t && mr(ct, t);
                          lt(null);
                        }}
                        onDragEnd={() => lt(null)}
                        className={`relative shrink-0 w-40 aspect-4/3 rounded-2xl overflow-hidden border-2 bg-ink cursor-grab active:cursor-grabbing transition ${ct === t ? "opacity-40 border-amber-400" : "border-transparent hover:border-amber-400/50"}`}
                      >
                        {e.banner_image_url || e.cover_preview_url ? (
                          <img
                            src={e.banner_image_url || e.cover_preview_url}
                            alt={e.title}
                            className="w-full h-full object-cover pointer-events-none"
                          />
                        ) : (
                          <div className="w-full h-full bg-cream/5" />
                        )}
                        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/10 to-transparent pointer-events-none" />
                        <span className="absolute top-2 left-2 w-7 h-7 rounded-full bg-amber-400 text-ink text-sm font-black flex items-center justify-center">
                          {t + 1}
                        </span>
                        <GripVertical className="absolute top-2.5 right-2 w-5 h-5 text-cream/70 pointer-events-none" />
                        <p className="absolute bottom-2 left-2.5 right-2.5 text-sm font-semibold text-cream truncate">
                          {e.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={() => b("add")}
                  className="group min-h-56 rounded-3xl border-2 border-dashed border-cream/15 hover:border-accent/60 hover:bg-accent/5 hidden sm:flex flex-col items-center justify-center gap-3 text-cream/60 hover:text-accent transition-colors cursor-pointer"
                >
                  <span className="w-14 h-14 rounded-full border-2 border-current flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Plus className="w-7 h-7" />
                  </span>
                  <span className="text-base font-bold">Add client gallery</span>
                </button>
                {k &&
                  [0, 1, 2].map((e) => (
                    <div
                      key={e}
                      className="min-h-72 rounded-3xl bg-cream/5 animate-pulse"
                      style={{
                        animationDelay: `${e * 120}ms`,
                      }}
                    />
                  ))}
                {!k && w.length > 0 && ur.length === 0 && (
                  <div className="xl:col-span-2 min-h-56 rounded-3xl border border-cream/10 flex flex-col items-center justify-center gap-2 text-center p-6">
                    <Search className="w-7 h-7 text-cream/25" />
                    <p className="text-base text-cream/60">No galleries match your search.</p>
                  </div>
                )}
                {!k &&
                  ur.map((e) => (
                    <AdminGalleryCard
                      key={e.id}
                      item={e}
                      onOpen={() => Fn(e)}
                      onTogglePaid={() => Xn(e.id)}
                      onTogglePublic={() => Yn(e.id)}
                      onToggleStatus={() => zn(e.id)}
                    />
                  ))}
              </div>
            </section>
          )}
          {h === "users" && <HelpDesk />}
          {h === "add" && (
            <section className="space-y-6 max-w-3xl">
              <PageHeader
                eyebrow="Galleries"
                title="New gallery"
                description="Name it and choose its address. Photos, design and pricing come next, in the gallery's editor."
                actions={
                  <button type="button" onClick={() => b("dashboard")} className={ai}>
                    <ChevronLeft className="w-4 h-4" />
                    {" All galleries"}
                  </button>
                }
              />
              <form onSubmit={Pn} className={`${Qr} p-5 sm:p-8 space-y-5`}>
                <div>
                  <label htmlFor="new-gallery-name" className={ei}>
                    Gallery name
                  </label>
                  <input
                    id="new-gallery-name"
                    type="text"
                    required
                    value={I}
                    onChange={(e) => L(e.target.value)}
                    placeholder="e.g. Varsity Softball Championship"
                    className={$}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="new-session-date" className={ei}>
                      Session date
                    </label>
                    <input
                      id="new-session-date"
                      type="date"
                      value={R}
                      onChange={(e) => ne(e.target.value)}
                      className={$}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-gallery-type" className={ei}>
                      Gallery type
                    </label>
                    <SuggestInput
                      id="new-gallery-type"
                      value={ie}
                      onChange={se}
                      suggestions={Ee.galleryTypes}
                      placeholder="Softball / Baseball / Lax"
                      className={ni}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="new-team-name" className={ei}>
                    {"Team name "}
                    <span className="font-normal text-cream/40">(optional)</span>
                  </label>
                  <SuggestInput
                    id="new-team-name"
                    value={me}
                    onChange={he}
                    suggestions={Ee.teamNames}
                    placeholder="e.g. West Bend Spartans"
                    className={ni}
                  />
                </div>
                <div>
                  <label htmlFor="new-gallery-description" className={ei}>
                    {"Description "}
                    <span className="font-normal text-cream/40">(optional)</span>
                  </label>
                  <textarea
                    id="new-gallery-description"
                    rows="3"
                    value={le}
                    onChange={(e) => pe(e.target.value)}
                    className={`${$} resize-y`}
                  />
                </div>
                <SlugField
                  mode={ge}
                  onModeChange={_e}
                  title={I}
                  slug={ve}
                  onSlugChange={ye}
                  viewPassword={xe}
                  onViewPasswordChange={we}
                  sessionDate={R}
                  isPrivate={ge === "id" || !!xe.trim()}
                />
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-accent/5 border border-accent/20 text-sm text-cream/70">
                  <KeyRound className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <p>You can generate a client claim PIN from the gallery's Details tab after creating it.</p>
                </div>
                <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                  <button type="button" onClick={() => b("dashboard")} className={ai}>
                    Cancel
                  </button>
                  <button type="submit" disabled={V} className={ii}>
                    {V ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    {V ? "Saving…" : "Create gallery"}
                  </button>
                </div>
              </form>
            </section>
          )}
          {h === "finance" && <FinancePanel onBack={() => b("dashboard")} />}
          {h === "bookings" && (
            <section className="space-y-6">
              <PageHeader
                eyebrow="Clients"
                title="Bookings"
                description="Session requests from the booking page. Change a status or reply to the client right here."
              />
              {_n && (
                <div role="alert" className={oi}>
                  {_n}
                </div>
              )}
              <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1 scrollbar-none">
                {ci.map((e) => {
                  let t = e === "all" ? fn.length : fn.filter((t) => t.status === e).length,
                    n = xn === e;
                  return (
                    <button
                      key={e}
                      type="button"
                      onClick={() => wn(e)}
                      aria-pressed={n}
                      className={`shrink-0 inline-flex items-center gap-2 min-h-11 pl-4 pr-2 rounded-full text-sm font-semibold capitalize cursor-pointer transition-colors ${n ? "bg-cream text-ink" : "border border-cream/15 text-cream/70 hover:text-cream hover:border-cream/40"}`}
                    >
                      {e}
                      <span
                        className={`min-w-7 h-7 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${n ? "bg-ink text-cream" : "bg-cream/10"}`}
                      >
                        {hn ? "·" : t}
                      </span>
                    </button>
                  );
                })}
              </div>
              {hn ? (
                <div className="space-y-4">
                  {[0, 1].map((e) => (
                    <div key={e} className="h-52 rounded-3xl bg-cream/5 animate-pulse" />
                  ))}
                </div>
              ) : sr.length === 0 ? (
                <div className={`${Qr} p-10 text-center`}>
                  <CalendarClock className="w-8 h-8 text-cream/25 mx-auto mb-3" />
                  <p className="text-base text-cream/60">
                    {xn === "all" ? "No bookings yet." : `No ${xn} bookings.`}
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {sr.map((e) => (
                    <li key={e.id} className={`${Qr} p-4 sm:p-6 space-y-5`}>
                      <div className="flex items-start gap-3 sm:gap-4">
                        <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-accent/15 text-accent text-lg font-black flex items-center justify-center shrink-0">
                          {(e.client_name || "?").trim().charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <p className="text-lg font-bold text-cream">{e.client_name}</p>
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${li[e.status] || li.cancelled}`}
                            >
                              {e.status}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
                            <a
                              href={`mailto:${e.client_email}`}
                              className="tap-area inline-flex items-center gap-1.5 text-cream/70 hover:text-accent break-all"
                            >
                              <Mail className="w-4 h-4 shrink-0" />
                              {e.client_email}
                            </a>
                            {e.client_phone && (
                              <a
                                href={`tel:${e.client_phone}`}
                                className="tap-area inline-flex items-center gap-1.5 text-cream/70 hover:text-accent"
                              >
                                <Phone className="w-4 h-4 shrink-0" />
                                {e.client_phone}
                              </a>
                            )}
                          </div>
                          <p className="mt-1.5 text-xs text-cream/40">
                            {"Requested "}
                            {formatDate(e.created_at)}
                          </p>
                        </div>
                      </div>
                      {(e.package || e.event_type || e.event_date || e.location) && (
                        <dl className="grid grid-cols-2 xl:grid-cols-5 gap-2 sm:gap-3">
                          {[
                            ["Package", e.package],
                            ["Type", e.event_type],
                            ["Date", e.event_date && formatDate(e.event_date)],
                            ["Starts", formatTimeOfDay(e.event_time)],
                            ["Location", e.location],
                          ]
                            .filter(([, e]) => e)
                            .map(([e, t]) => (
                              <div
                                key={e}
                                className="p-3 rounded-2xl bg-ink/60 border border-cream/5 min-w-0"
                              >
                                <dt className="text-xs font-semibold uppercase tracking-wider text-cream/40">
                                  {e}
                                </dt>
                                <dd className="mt-1 text-sm text-cream wrap-break-word">{t}</dd>
                              </div>
                            ))}
                        </dl>
                      )}
                      {e.message && (
                        <blockquote className="text-sm sm:text-base text-cream/80 border-l-2 border-accent/60 pl-4 whitespace-pre-wrap">
                          {e.message}
                        </blockquote>
                      )}
                      {e.replies?.length > 0 && (
                        <div className="space-y-2">
                          {e.replies.map((e, t) => (
                            <div
                              key={t}
                              className="ml-6 sm:ml-12 p-3 sm:p-4 rounded-2xl rounded-tr-md bg-accent/10 border border-accent/20"
                            >
                              <p className="text-sm text-cream whitespace-pre-wrap">{e.message}</p>
                              <p className="text-xs text-cream/50 mt-2">
                                {"You replied · "}
                                {formatDate(e.created_at)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="pt-4 border-t border-cream/10 space-y-3">
                        <textarea
                          rows={2}
                          value={Tn[e.id] || ""}
                          onChange={(t) =>
                            En((n) => ({
                              ...n,
                              [e.id]: t.target.value,
                            }))
                          }
                          placeholder={`Reply to ${e.client_name}…`}
                          aria-label={`Reply to ${e.client_name}`}
                          className={`${$} resize-y`}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <label htmlFor={`booking-status-${e.id}`} className="sr-only">
                            Booking status
                          </label>
                          <select
                            id={`booking-status-${e.id}`}
                            value={e.status}
                            onChange={(t) => X(e.id, t.target.value)}
                            className={ri}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => or(e.id)}
                            aria-label="Delete booking"
                            title="Delete booking"
                            className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-cream/10 text-cream/50 hover:text-red-400 hover:border-red-400/50 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => ar(e.id)}
                            disabled={Dn === e.id || !(Tn[e.id] || "").trim()}
                            className={`${ii} ml-auto`}
                          >
                            {Dn === e.id ? (
                              <LoaderCircle className="w-4 h-4 animate-spin" />
                            ) : (
                              <Send className="w-4 h-4" />
                            )}
                            {Dn === e.id ? "Sending…" : "Send reply"}
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {h === "refunds" && <RefundsPanel galleries={w} onBack={() => b("dashboard")} />}
          {h === "discounts" && <DiscountsPanel onBack={() => b("dashboard")} />}
          {h === "packages" && <PackagesPanel onBack={() => b("dashboard")} />}
          {h === "edit" && U && (
            <section className="space-y-5 sm:space-y-6">
              <button
                type="button"
                onClick={() => b("dashboard")}
                className="inline-flex items-center gap-1.5 -ml-1 px-1 text-sm font-semibold text-cream/60 hover:text-accent cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                {" All galleries"}
              </button>
              <div className={`${Qr} p-4 sm:p-6`}>
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-ink border border-cream/10 shrink-0">
                    {U.banner_image_url || U.cover_preview_url ? (
                      <img
                        src={U.banner_image_url || U.cover_preview_url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Images className="w-8 h-8 text-cream/15" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent">
                      Editing gallery
                    </p>
                    <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-cream leading-tight line-clamp-2">
                      {U.title || "Untitled gallery"}
                    </h1>
                    <p className="mt-1 text-sm text-cream/50 truncate">/galleries/{U.slug}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-cream/10 flex flex-wrap items-center gap-2">
                  <TogglePill
                    on={String(U.status).toLowerCase() === "online"}
                    label={`Status: ${Yr(U.status)}`}
                    tone="green"
                    offTone="red"
                    title="Whether the claimed client currently has access"
                    onClick={() => zn(U.id)}
                    className="px-4 rounded-full"
                  />
                  <Link
                    to={`/galleries/${U.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${ai} sm:ml-auto`}
                  >
                    <ExternalLink className="w-4 h-4" />
                    {" View gallery"}
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-[12.5rem_minmax(0,1fr)] gap-4 xl:gap-6 items-start">
                <nav
                  aria-label="Gallery editor sections"
                  className="flex xl:flex-col gap-1.5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 xl:pb-0 scrollbar-none xl:sticky xl:top-24"
                >
                  {si.map(({ key: e, label: t, icon: _Cn2 }) => {
                    let r = x === e;
                    return (
                      <button
                        key={e}
                        type="button"
                        onClick={() => C(e)}
                        aria-current={r ? "page" : undefined}
                        className={`shrink-0 inline-flex items-center gap-2.5 min-h-11 px-4 rounded-full xl:rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${r ? "bg-accent text-ink" : "border border-cream/10 xl:border-transparent text-cream/70 hover:text-cream hover:bg-cream/5"}`}
                      >
                        <_Cn2 className="w-4 h-4 shrink-0" />
                        {t}
                      </button>
                    );
                  })}
                </nav>
                <div className={`${Qr} min-w-0 p-4 sm:p-6 lg:p-8 space-y-6`}>
                  {x === "Details" && (
                    <form onSubmit={Rn} className="space-y-4">
                      <div>
                        <label className={ei}>Gallery Name</label>
                        <input
                          type="text"
                          value={U.title || ""}
                          onChange={(e) => {
                            let t = e.target.value;
                            W((e) => ({
                              ...e,
                              title: t,
                              ...((e.slug_mode || "auto") === "auto"
                                ? {
                                    slug: bn(t),
                                  }
                                : {}),
                            }));
                          }}
                          className={$}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="edit-gallery-type" className={ei}>
                            Gallery Type
                          </label>
                          <SuggestInput
                            id="edit-gallery-type"
                            value={U.gallery_type || ""}
                            onChange={(e) =>
                              W((t) => ({
                                ...t,
                                gallery_type: e,
                              }))
                            }
                            suggestions={Ee.galleryTypes}
                            placeholder="Softball / Baseball / Lax"
                            className={ni}
                          />
                        </div>
                        <div>
                          <label htmlFor="edit-team-name" className={ei}>
                            Team Name
                          </label>
                          <SuggestInput
                            id="edit-team-name"
                            value={U.team_name || ""}
                            onChange={(e) =>
                              W((t) => ({
                                ...t,
                                team_name: e,
                              }))
                            }
                            suggestions={Ee.teamNames}
                            placeholder="Optional"
                            className={ni}
                          />
                        </div>
                      </div>
                      <SlugField
                        mode={U.slug_mode || "auto"}
                        onModeChange={(e) =>
                          W((t) => ({
                            ...t,
                            slug_mode: e,
                            ...(e === "manual" && !t.slug
                              ? {
                                  slug: bn(t.title),
                                }
                              : {}),
                          }))
                        }
                        title={U.title}
                        slug={U.slug}
                        onSlugChange={(e) =>
                          W((t) => ({
                            ...t,
                            slug: e,
                          }))
                        }
                        viewPassword={U.view_password || ""}
                        onViewPasswordChange={(e) =>
                          W((t) => ({
                            ...t,
                            view_password: e,
                          }))
                        }
                        sessionDate={U.date || U.session_date}
                        isPrivate={!U.is_public}
                        exceptId={U.id}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className={ei}>Session Date</label>
                          <input
                            type="date"
                            value={U.date || U.session_date || ""}
                            onChange={(e) =>
                              W({
                                ...U,
                                date: e.target.value,
                              })
                            }
                            className={$}
                          />
                        </div>
                        <div>
                          <label className={ei}>Payment Status</label>
                          <button
                            type="button"
                            onClick={() => Xn(U.id)}
                            className={`w-full min-h-11 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors text-left ${U.payment_status === "paid" ? "bg-[#6cc255]/20 border border-[#6cc255] text-accent" : "bg-ink border border-cream/15 text-cream/70 hover:border-cream/40"}`}
                          >
                            {U.payment_status === "paid"
                              ? "Paid, click to mark unpaid"
                              : "Unpaid, click to mark paid"}
                          </button>
                        </div>
                        <div>
                          <label className={ei}>Public Listing</label>
                          <button
                            type="button"
                            onClick={() => Yn(U.id)}
                            className={`w-full min-h-11 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors text-left ${U.is_public ? "bg-sky-500/20 border border-sky-500 text-sky-400" : "bg-ink border border-cream/15 text-cream/70 hover:border-cream/40"}`}
                          >
                            {U.is_public ? "Public, click to make private" : "Private, click to make public"}
                          </button>
                        </div>
                      </div>
                      <div className={$r}>
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <label className="flex items-center gap-2 text-base font-bold text-cream">
                            <KeyRound className="w-4.5 h-4.5 text-accent" />
                            {" Claim PIN"}
                          </label>
                          <button
                            type="button"
                            onClick={Zn}
                            disabled={gt}
                            className="min-h-10 px-4 py-2 bg-ink border border-accent/40 text-accent text-sm font-bold rounded-full hover:bg-accent hover:text-ink transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {gt ? "Generating…" : "Generate 6-digit PIN (7-day expiry)"}
                          </button>
                        </div>
                        {U.claimed_by_user_id ? (
                          <p className="text-sm text-accent">
                            Claimed
                            {U.claimed_by_email
                              ? ` by ${clientLabel({
                                  username: U.claimed_by_username,
                                  email: U.claimed_by_email,
                                })}`
                              : ""}
                            . Generate a new PIN to release this claim and reopen it.
                          </p>
                        ) : U.access_pin ? (
                          <div className="text-sm text-slate-300 space-y-2">
                            <p className="flex items-baseline gap-3">
                              {"Current PIN: "}
                              <span className="font-mono text-accent text-2xl font-bold tracking-[0.3em]">
                                {U.access_pin}
                              </span>
                            </p>
                            {U.access_pin_expires_at && (
                              <p className="text-slate-500">
                                {"Expires "}
                                {new Date(U.access_pin_expires_at).toLocaleString()}
                              </p>
                            )}
                            <p className="text-slate-500">
                              Give this PIN to your client. They enter it at the top of the gallery page to
                              claim it.
                            </p>
                            <button
                              type="button"
                              onClick={ir}
                              className="min-h-10 px-4 py-2 bg-ink border border-accent/40 text-accent text-sm font-bold rounded-full hover:bg-accent hover:text-ink transition-colors cursor-pointer"
                            >
                              {ft ? "Copied!" : "Copy Ready-to-Click Link"}
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm text-cream/50">
                            No active PIN. Generate one to let a client claim this gallery.
                          </p>
                        )}
                      </div>
                      <div className={$r}>
                        <label className="flex items-center gap-2 text-base font-bold text-cream">
                          <Mail className="w-4.5 h-4.5 text-accent" />
                          {" Email Client: Gallery Ready"}
                        </label>
                        <p className="text-sm text-cream/50">
                          {U.claimed_by_user_id
                            ? "Sends a link straight to their gallery."
                            : "Sends a link and the current claim PIN, so the client can get in without a separate message."}
                        </p>
                        <input
                          type="email"
                          value={vt}
                          onChange={(e) => yt(e.target.value)}
                          placeholder="client@example.com"
                          className={$}
                        />
                        <textarea
                          value={bt}
                          onChange={(e) => xt(e.target.value)}
                          placeholder="Add a personal note (optional)"
                          rows={2}
                          className={`${$} resize-y`}
                        />
                        <div className="flex items-center gap-3 flex-wrap">
                          <button
                            type="button"
                            onClick={Qn}
                            disabled={Tt || !vt.trim()}
                            className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 bg-ink border border-accent/40 text-accent text-sm font-bold rounded-full hover:bg-accent hover:text-ink transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {Tt ? (
                              <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Mail className="w-3.5 h-3.5" />
                            )}
                            {Tt ? "Sending…" : "Send"}
                          </button>
                          {Dt && (
                            <span
                              className={`text-sm ${Dt.type === "ok" ? "text-accent" : Dt.type === "warn" ? "text-amber-400" : "text-red-400"}`}
                            >
                              {Dt.text}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={$r}>
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <label className="flex items-center gap-2 text-base font-bold text-cream">
                            <Download className="w-4.5 h-4.5 text-accent" />
                            {" Download Limit"}
                          </label>
                          <span className="text-sm text-cream/50">
                            {U.download_count || 0}
                            {" used"}
                            {U.download_limit == null || U.download_limit === -1
                              ? " / Unlimited"
                              : ` / ${U.download_limit}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <input
                            type="number"
                            min="-1"
                            step="1"
                            placeholder="Unlimited"
                            value={
                              U.download_limit == null || U.download_limit === -1
                                ? -1
                                : (U.download_limit ?? "")
                            }
                            onChange={(e) => {
                              let t = e.target.value,
                                n = t === "" ? null : Number(t);
                              W({
                                ...U,
                                download_limit: n === -1 ? null : n,
                              });
                            }}
                            className={`w-36 px-4 ${ti}`}
                          />
                          <p className="text-sm text-cream/50 flex-1 min-w-50">
                            Use -1 for unlimited, or 0 for a normal zero-download gallery. Any other number is
                            the cap.
                          </p>
                        </div>
                      </div>
                      <div className="pt-4 flex justify-end">
                        <button type="submit" disabled={V} className={ii}>
                          {V ? "Saving…" : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  )}
                  {x === "Photos" && (
                    <div className="space-y-6">
                      <PhotoUploader
                        galleryId={U.id}
                        teamName={U.team_name || U.teamName || ""}
                        onUploadComplete={() => kn(U.id)}
                      />
                      {ze && <p className="text-xs text-red-400">{ze}</p>}
                      {Le ? (
                        <p className="text-sm text-slate-400">Loading photos…</p>
                      ) : (
                        <>
                          {Me.length > 1 && (
                            <p className="text-sm text-cream/50 -mb-2">
                              Drag a photo to reorder. This is the order clients see in the gallery.
                            </p>
                          )}
                          <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
                            {Me.map((e, t) => (
                              <div
                                key={e.id}
                                draggable
                                onDragStart={() => We(t)}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  Ue !== null && Ue !== t && An(Ue, t);
                                  We(null);
                                }}
                                onDragEnd={() => We(null)}
                                className={`aspect-4/3 relative rounded-2xl overflow-hidden border-2 bg-ink cursor-grab active:cursor-grabbing transition-opacity ${Ue === t ? "opacity-40 border-accent" : "border-transparent hover:border-cream/20"}`}
                              >
                                <img
                                  src={e.preview_url}
                                  alt={e.filename}
                                  className="w-full h-full object-cover pointer-events-none"
                                />
                                <span className="absolute top-2 left-2 min-w-7 h-7 px-1.5 rounded-full bg-ink/85 text-xs font-bold text-accent flex items-center justify-center">
                                  {t + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={(t) => {
                                    t.stopPropagation();
                                    jn(e.id);
                                  }}
                                  disabled={Ge === e.id}
                                  aria-label="Delete photo"
                                  className="absolute top-2 right-2 w-9 h-9 rounded-full bg-ink/85 text-red-400 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                                <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-ink/90 to-transparent px-2.5 pt-6 pb-2 text-xs text-cream truncate pointer-events-none">
                                  {e.filename}
                                  {e.player_name ? ` · ${e.player_name}` : ""}
                                </div>
                              </div>
                            ))}
                            {!Me.length && (
                              <p className="col-span-full text-sm text-cream/50 py-6 text-center">
                                No photos yet. Upload a batch above.
                              </p>
                            )}
                          </div>
                          {Me.length > 0 && <PhotoSectionsEditor photos={Me} onChange={Ie} />}
                        </>
                      )}
                    </div>
                  )}
                  {x === "Design" && (
                    <div className="space-y-6">
                      <div>
                        <label className="flex items-center gap-3 min-h-11 px-4 py-2 rounded-2xl border border-cream/10 bg-ink/50 text-sm text-cream cursor-pointer w-fit">
                          <input
                            type="checkbox"
                            checked={!!U.featured}
                            onChange={Jn}
                            className="w-5 h-5 accent-[#6cc255] cursor-pointer"
                          />
                          <Star className="w-3.5 h-3.5 text-amber-400" />
                          {" Feature this gallery on the public listing"}
                        </label>
                      </div>
                      {Le ? (
                        <p className="text-sm text-slate-400">Loading photos…</p>
                      ) : Me.length === 0 ? (
                        <p className="text-sm text-cream/50">
                          Upload photos in the Photos & Media tab first.
                        </p>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <CoverPhotoPicker
                              label="Cover Photo"
                              photos={Me}
                              selectedUrl={U.cover_preview_url}
                              onSelect={Vn}
                            />
                            <BannerPhotoPicker
                              photos={Me}
                              selectedUrls={U.hero_photo_urls || []}
                              positions={U.hero_photo_positions || []}
                              onChange={Hn}
                              max={6}
                            />
                          </div>
                          {(U.hero_photo_urls || []).length > 1 && (
                            <div>
                              <p className="text-base font-bold text-cream mb-3">Hero Effect</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {SLIDESHOW_EFFECTS.map((e) => (
                                  <button
                                    key={e.value}
                                    type="button"
                                    onClick={() => Un(e.value)}
                                    className={`text-left p-4 rounded-2xl border text-sm cursor-pointer transition-colors ${(U.hero_effect || "fade") === e.value ? "border-accent bg-accent/10 text-accent" : "border-cream/10 bg-ink/50 text-cream/80 hover:border-cream/30"}`}
                                  >
                                    <p className="font-bold text-base">{e.label}</p>
                                    <p className="text-sm text-cream/50 mt-1">{e.description}</p>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                      <div>
                        <p className="text-base font-bold text-cream mb-3">Grid Layout</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {GALLERY_LAYOUTS.map((e) => (
                            <button
                              key={e.value}
                              type="button"
                              onClick={() => qn(e.value)}
                              className={`text-left p-4 rounded-2xl border text-sm cursor-pointer transition-colors ${(U.layout || "grid") === e.value ? "border-accent bg-accent/10 text-accent" : "border-cream/10 bg-ink/50 text-cream/80 hover:border-cream/30"}`}
                            >
                              <p className="font-bold text-base">{e.label}</p>
                              <p className="text-sm text-cream/50 mt-1">{e.description}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-base font-bold text-cream mb-3">Look & Feel</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                          {TITLE_STYLES.map((e) => (
                            <button
                              key={e.value}
                              type="button"
                              onClick={() => Wn(e.value)}
                              className={`text-left p-4 rounded-2xl border text-sm cursor-pointer transition-colors ${(U.design_preset || "classic") === e.value ? "border-accent bg-accent/10 text-accent" : "border-cream/10 bg-ink/50 text-cream/80 hover:border-cream/30"}`}
                            >
                              <p className="font-bold text-base">{e.label}</p>
                              <p className="text-sm text-cream/50 mt-1">{e.description}</p>
                            </button>
                          ))}
                        </div>
                        <p className="text-base font-bold text-cream mb-3">Color Palette</p>
                        <div className="flex flex-wrap gap-3">
                          {ACCENT_COLORS.map((e) => (
                            <button
                              key={e.value}
                              type="button"
                              title={e.label}
                              aria-label={e.label}
                              onClick={() => Kn(e.value)}
                              className={`w-11 h-11 rounded-full cursor-pointer transition-transform hover:scale-110 ${(U.design_palette || "signature") === e.value ? "ring-2 ring-offset-2 ring-offset-slate-900 ring-[#6cc255]" : ""}`}
                              style={{
                                backgroundColor: e.hex,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  {x === "Protection" && (
                    <WatermarkSettings
                      gallery={U}
                      coverUrl={U.cover_preview_url || Me[0]?.preview_url || ""}
                      onChange={Gn}
                      saving={ln}
                    />
                  )}
                  {x === "Promotions" && (
                    <div className="space-y-6">
                      <div className={$r}>
                        <label className="flex items-center gap-2 text-base font-bold text-cream">
                          <DollarSign className="w-4.5 h-4.5 text-accent" />
                          {" Early-Bird / Launch Pricing"}
                        </label>
                        <p className="text-sm text-cream/50">
                          Optionally runs this gallery on its own pricing schedule instead of the site
                          catalog: a flat price per photo, a discounted full-gallery price for anyone who
                          pre-registers, and a standard full-gallery price for a window of days after launch.
                          Set a launch date to turn that on — or leave it blank and just set a card image
                          below.
                        </p>
                        <label className="flex items-center gap-3 min-h-11 px-4 py-2 rounded-2xl border border-cream/10 bg-ink/50 text-sm text-cream cursor-pointer w-fit">
                          <input
                            type="checkbox"
                            checked={K.enabled}
                            onChange={(e) =>
                              Pt((t) => ({
                                ...t,
                                enabled: e.target.checked,
                              }))
                            }
                            className="w-5 h-5 accent-[#6cc255] cursor-pointer"
                          />
                          Promotion enabled
                          {Mt && !K.enabled && (
                            <span className="text-sm text-amber-400">
                              — currently off, gallery uses normal pricing
                            </span>
                          )}
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                              {"Launch date "}
                              <span className="font-normal text-cream/40">(optional)</span>
                            </label>
                            <input
                              type="datetime-local"
                              value={K.launchDate}
                              onChange={(e) =>
                                Pt((t) => ({
                                  ...t,
                                  launchDate: e.target.value,
                                }))
                              }
                              className={$}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                              Per photo ($)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={K.individualPhoto}
                              onChange={(e) =>
                                Pt((t) => ({
                                  ...t,
                                  individualPhoto: e.target.value,
                                }))
                              }
                              className={$}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                              Early bird ($)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={K.earlyBird}
                              onChange={(e) =>
                                Pt((t) => ({
                                  ...t,
                                  earlyBird: e.target.value,
                                }))
                              }
                              className={$}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                              Standard ($)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={K.standard}
                              onChange={(e) =>
                                Pt((t) => ({
                                  ...t,
                                  standard: e.target.value,
                                }))
                              }
                              className={$}
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="text-sm text-cream/70">
                            Standard price available for (days after launch)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={K.windowDays}
                            onChange={(e) =>
                              Pt((t) => ({
                                ...t,
                                windowDays: e.target.value,
                              }))
                            }
                            className={`w-24 px-3 ${ti}`}
                          />
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <label className="text-sm text-cream/70">
                            After the window, full gallery costs ($)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="—"
                            value={K.postPromo}
                            onChange={(e) =>
                              Pt((t) => ({
                                ...t,
                                postPromo: e.target.value,
                              }))
                            }
                            className={`w-28 px-3 ${ti}`}
                          />
                          <p className="text-sm text-cream/50 flex-1 min-w-50">
                            {K.postPromo.trim()
                              ? "The everyday price once the launch window closes — usually higher than both promo prices, since the discount was for buying early."
                              : "Leave blank and the whole-gallery offer disappears when the window closes; latecomers can then only buy photos one at a time."}
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-sm font-semibold text-cream/80">
                              Gallery Card Image (optional)
                            </label>
                            {K.bannerImageUrl && (
                              <button
                                type="button"
                                onClick={() => er("")}
                                disabled={Qt || Jt}
                                className="px-2 text-sm text-cream/50 hover:text-red-400 disabled:opacity-50 cursor-pointer"
                              >
                                Use cover photo instead
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-cream/50 mb-2">
                            Shown as this gallery's thumbnail on the public /galleries browse page and the
                            home page carousel — not on the gallery's own page. Compressed automatically on
                            upload, and saved as soon as you pick it (no need to press Update below).
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                            <div>
                              <p className="text-xs font-semibold text-cream/50 uppercase tracking-wider mb-2">
                                Browse-page preview
                              </p>
                              <GalleryBrowseCard
                                linkTo={false}
                                onImageError={() => an(true)}
                                item={{
                                  title: U.title,
                                  gallery_type: U.gallery_type,
                                  team_name: U.team_name,
                                  session_date: U.session_date,
                                  photo_count: Me.length,
                                  cover_preview_url: U.cover_preview_url,
                                  banner_image_url: q ? null : K.bannerImageUrl || null,
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              {q && (
                                <p className="text-sm text-red-400">
                                  This image URL didn't load in the browser, so the card falls back to the
                                  cover photo. Try uploading it again.
                                </p>
                              )}
                              <div className="flex items-center gap-2 flex-wrap">
                                <label className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 bg-ink border border-accent/40 text-accent text-sm font-bold rounded-full hover:bg-accent hover:text-ink transition-colors cursor-pointer">
                                  {Jt || Qt ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : null}
                                  {Jt ? "Compressing & uploading…" : Qt ? "Saving…" : "Upload Card Image"}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif"
                                    onChange={tr}
                                    disabled={Jt || Qt}
                                    className="hidden"
                                  />
                                </label>
                                {Xt && <span className="text-sm text-red-400">{Xt}</span>}
                                {!Xt && en && (
                                  <span
                                    className={`text-sm ${en.type === "ok" ? "text-accent" : "text-red-400"}`}
                                  >
                                    {en.text}
                                  </span>
                                )}
                              </div>
                              {Me.length > 0 && (
                                <details>
                                  <summary className="min-h-11 flex items-center text-sm font-semibold text-cream/60 cursor-pointer hover:text-accent">
                                    Or pick one of this gallery's photos instead
                                  </summary>
                                  <div className="mt-2">
                                    <CoverPhotoPicker
                                      label=""
                                      photos={Me}
                                      selectedUrl={K.bannerImageUrl}
                                      disabled={Qt || Jt}
                                      onSelect={(e) => er(e.preview_url)}
                                    />
                                  </div>
                                </details>
                              )}
                              {!K.bannerImageUrl && (
                                <p className="text-sm text-cream/50">
                                  Leave unset and the gallery's cover photo is used instead
                                  {U.cover_preview_url
                                    ? "."
                                    : " — this gallery has no cover photo yet, so its card shows a placeholder."}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="pt-3 border-t border-slate-800">
                          <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                            {"What Buyers Get "}
                            <span className="font-normal text-cream/40">(optional)</span>
                          </label>
                          <p className="text-sm text-cream/50 mb-2">
                            Shown on the pre-registration page and on the gallery's own early-bird panel. The
                            price tells someone what it costs; this is where you tell them what it is.
                          </p>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <div>
                                <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                                  Description
                                </label>
                                <textarea
                                  rows={4}
                                  value={K.promoDescription}
                                  onChange={(e) =>
                                    Pt((t) => ({
                                      ...t,
                                      promoDescription: e.target.value,
                                    }))
                                  }
                                  maxLength={1e3}
                                  placeholder="Every photo I shot at the game, edited and ready to print or post. Registering now locks in the lower price before the gallery goes live."
                                  className={`${$} resize-y`}
                                />
                                <p className="text-xs text-cream/40 mt-1">
                                  {K.promoDescription.length}/1000 · line breaks are kept
                                </p>
                              </div>
                              <div>
                                <label className="block text-sm font-semibold text-cream/80 mb-1.5">
                                  What's included — one per line
                                </label>
                                <textarea
                                  rows={5}
                                  value={K.promoIncludes}
                                  onChange={(e) =>
                                    Pt((t) => ({
                                      ...t,
                                      promoIncludes: e.target.value,
                                    }))
                                  }
                                  placeholder={
                                    "Every photo from the game\nFull resolution, no watermark\nYours to print and share\nDownload as many times as you like"
                                  }
                                  className={`${$} resize-y`}
                                />
                                <p
                                  className={`text-sm mt-1 ${dr.length > 12 ? "text-amber-400" : "text-slate-600"}`}
                                >
                                  {dr.length > 12
                                    ? `${dr.length} lines — only the first 12 are saved`
                                    : `${dr.length} item${dr.length === 1 ? "" : "s"} · up to 12`}
                                </p>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-cream/50 uppercase tracking-wider mb-2">
                                Buyer's view
                              </p>
                              {K.promoDescription.trim() || dr.length ? (
                                <EarlyBirdIncludes
                                  description={K.promoDescription.trim()}
                                  includes={dr.slice(0, 12)}
                                />
                              ) : (
                                <div className="rounded-2xl border border-dashed border-cream/15 p-5 text-sm text-cream/40">
                                  Nothing here yet — leave both blank and buyers just see the price and dates,
                                  the same as before.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap pt-1">
                          <button
                            type="button"
                            onClick={$n}
                            disabled={Ft}
                            className="min-h-10 px-4 py-2 bg-ink border border-accent/40 text-accent text-sm font-bold rounded-full hover:bg-accent hover:text-ink transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {Ft ? "Saving…" : Mt ? "Update Promotion" : "Save Promotion"}
                          </button>
                          {Lt && (
                            <span className={`text-sm ${Lt.type === "ok" ? "text-accent" : "text-red-400"}`}>
                              {Lt.text}
                            </span>
                          )}
                        </div>
                        {Mt && (
                          <div className="pt-3 border-t border-slate-800 space-y-2">
                            <div className="flex items-start gap-3 p-4 rounded-2xl bg-ink/60 border border-cream/10">
                              <CalendarClock className={`w-5 h-5 mt-0.5 shrink-0 ${fr.tone}`} />
                              <div>
                                <p className={`text-sm font-bold ${fr.tone}`}>{fr.label}</p>
                                {fr.detail && <p className="text-sm text-cream/50 mt-0.5">{fr.detail}</p>}
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-3 flex-wrap">
                              <p className="text-xs text-slate-400">
                                {zt == null ? "Loading…" : `${zt} pre-registered`}
                              </p>
                              <button
                                type="button"
                                onClick={rr}
                                disabled={Wt || !zt}
                                className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 bg-ink border border-accent/40 text-accent text-sm font-bold rounded-full hover:bg-accent hover:text-ink transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                {Wt ? (
                                  <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Mail className="w-3.5 h-3.5" />
                                )}
                                {Wt ? "Sending…" : "Email “It’s Live” to Pre-Registered"}
                              </button>
                            </div>
                            {Kt && (
                              <p className={`text-sm ${Kt.type === "ok" ? "text-accent" : "text-red-400"}`}>
                                {Kt.text}
                              </p>
                            )}
                            <div className="flex items-center gap-2 flex-wrap">
                              <code className="text-sm text-cream/70 bg-ink/60 border border-cream/10 rounded-lg px-2.5 py-1.5 break-all">
                                /galleries/{U.slug}
                              </code>
                              <button
                                type="button"
                                onClick={nr}
                                className="px-2 text-sm font-bold text-accent hover:underline cursor-pointer"
                              >
                                {on ? "Copied!" : "Copy share link"}
                              </button>
                              <Link
                                to={`/galleries/${U.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="tap-area px-2 text-sm font-bold text-cream/60 hover:text-accent"
                              >
                                Open ↗
                              </Link>
                            </div>
                            <p className="text-sm text-cream/50">
                              {fr.phase === "unscheduled"
                                ? "Set a launch date above and this page shows the pre-registration sign-up until that date."
                                : "One link for both stages: it shows the pre-registration sign-up until the launch date, then becomes the gallery. The old /pre-register link redirects here."}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {x === "Setup" && (
                    <div className="space-y-8">
                      <ShareLinksPanel galleryId={U.id} photos={Me} claimedByEmail={U.claimed_by_email} />
                      <div className="p-5 sm:p-6 bg-red-500/5 border border-red-500/25 rounded-2xl">
                        <h3 className="text-base font-bold text-red-300 flex items-center gap-2 mb-2">
                          <Trash2 className="w-4 h-4" />
                          {" Danger Zone"}
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">
                          Permanently deletes this gallery, its photos, and associated storage objects.
                        </p>
                        {ut ? (
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-sm font-semibold text-red-300">Are you sure?</span>
                            <button
                              type="button"
                              onClick={Bn}
                              disabled={mt}
                              className="min-h-11 px-5 text-sm font-bold rounded-full bg-red-600 text-white hover:bg-red-500 disabled:opacity-60 cursor-pointer"
                            >
                              {mt ? "Deleting…" : "Yes, delete permanently"}
                            </button>
                            <button
                              type="button"
                              onClick={() => dt(false)}
                              className="min-h-11 px-5 text-sm font-bold rounded-full bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => dt(true)}
                            className="min-h-11 px-5 text-sm font-bold rounded-full bg-red-900/40 text-red-300 hover:bg-red-900/60 cursor-pointer"
                          >
                            Delete Gallery
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
export default AdminDashboard;
