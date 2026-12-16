import {
  CircleCheck,
  Clock,
  Coins,
  Download,
  Image,
  LoaderCircle,
  Lock,
  Receipt,
  ShieldAlert,
  ShoppingBag,
  TriangleAlert,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { WatermarkOverlay, resolveWatermark, shouldShowWatermark } from "../components/WatermarkOverlay.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  createRefundRequest,
  downloadPurchasePhoto,
  downloadPurchaseZip,
  getMyRefundRequests,
  getPurchase,
  redeemCredits,
  requestDownload,
} from "../lib/api.js";
import { loginPath } from "../lib/authRedirect.js";
import { useCaptureGuard } from "../lib/captureGuard.js";
import { formatDate } from "../lib/dates.js";
import { getDisplayName } from "../lib/displayName.js";
import { CREDITS_ENABLED } from "../lib/features.js";
import { photoAspectRatio } from "../lib/photoAspect.js";
import { formatPrice } from "../lib/pricing.js";
import { REFUND_REASONS_BY_CODE } from "../lib/refunds.js";
import { saveImage } from "../lib/saveImage.js";
import { useSEO } from "../lib/useSEO.js";
const re = 3e3;
const ie = 20;
function z(e) {
  if (!e) return null;
  let t = new Date(e).getTime(),
    n = t - Date.now();
  if (Number.isNaN(t) || n <= 0) return "Expired";
  let r = Math.max(0, Math.floor(n / 36e5)),
    i = Math.max(0, Math.floor((n % 36e5) / 6e4));
  return r > 0 ? `${r}h ${i}m left` : i > 0 ? `${i}m left` : "Less than a minute left";
}
function DownloadWindow(e) {
  let { expiresAt: n, expired: r, downloadsRemaining: a, downloadLimit: o } = e,
    s = a === undefined ? null : a,
    c = o === undefined ? null : o,
    u = () => new Date(n) - Date.now();
  let [d, f] = useState(u);
  useEffect(() => {
    if (!n) return;
    let e = setInterval(() => f(new Date(n) - Date.now()), 1000);
    return () => clearInterval(e);
  }, [n]);
  if (!n) return null;
  let h = s != null && s <= 0,
    g = r || d <= 0 || h,
    _ = Math.floor(d / 36e5),
    v = Math.floor((d % 36e5) / 6e4),
    y = Math.floor((d % 6e4) / 1e3),
    b = !g && (d < 18e5 || (s != null && s <= 1)),
    x = `mb-6 flex items-start gap-3 p-4 rounded-xl border ${g ? "border-red-500/40 bg-red-500/10" : b ? "border-amber-500/40 bg-amber-500/10" : "border-slate-700 bg-slate-900/60"}`,
    S = `w-5 h-5 shrink-0 mt-0.5 ${g ? "text-red-400" : b ? "text-amber-300" : "text-slate-300"}`;
  return (
    <div className={x}>
      <Clock className={S} />
      <div>
        {g ? (
          <>
            <p className="text-sm font-semibold text-white">
              {h && d > 0 ? "You have used every download on this order" : "This download window has closed"}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              If you didn't manage to save your files,{" "}
              <a href="mailto:support@editgenlx.com" className="text-[#6cc255] underline underline-offset-2">
                get in touch
              </a>{" "}
              — we'll sort it out.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-white">
              {_ > 0 ? `${_}h ${v}m` : `${v}m ${y}s`}
              {" left to download"}
              {s != null && (
                <span className="text-slate-300 font-normal">
                  {" "}
                  {"· "}
                  {s}
                  {" of "}
                  {c}
                  {" download"}
                  {c === 1 ? "" : "s"}
                  {" left"}
                </span>
              )}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              Save your files to your device now — this link stops working {new Date(n).toLocaleString()}
              {s != null && ", or once the downloads above are used up"}.
              {s != null && (
                <>
                  {" "}
                  <Link
                    to={loginPath(window.location.pathname)}
                    className="text-[#6cc255] underline underline-offset-2"
                  >
                    Buying with an account
                  </Link>{" "}
                  gives you 24 hours and unlimited re-downloads, same price.
                </>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
function B(e) {
  let { status: n } = e,
    r =
      {
        paid: "bg-[#6cc255]/15 text-[#6cc255] border-[#6cc255]/40",
        pending: "bg-amber-500/15 text-amber-300 border-amber-500/40",
        refunded: "bg-slate-700/40 text-slate-300 border-slate-600",
        cancelled: "bg-slate-700/40 text-slate-400 border-slate-700",
      }[n] || "bg-slate-800 text-slate-300 border-slate-700";
  let i = `px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide rounded-full border ${r}`;
  return <span className={i}>{n}</span>;
}
function V(e) {
  let { status: n } = e,
    r =
      {
        open: "bg-amber-500/15 text-amber-300 border-amber-500/40",
        reviewing: "bg-sky-500/15 text-sky-300 border-sky-500/40",
        approved: "bg-[#6cc255]/15 text-[#6cc255] border-[#6cc255]/40",
        declined: "bg-red-500/15 text-red-300 border-red-500/40",
        resolved: "bg-slate-700/40 text-slate-300 border-slate-600",
      }[n] || "bg-slate-800 text-slate-300 border-slate-700";
  let i = r,
    a =
      {
        open: "Open",
        reviewing: "Reviewing",
        approved: "Approved",
        declined: "Denied",
        resolved: "Resolved",
      }[n] ||
      n ||
      "Unknown";
  let o = a,
    s = `px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide rounded-full border ${i}`;
  return <span className={s}>{o}</span>;
}
function H(e) {
  let {
      photo: n,
      action: r,
      busy: a,
      label: o,
      icon: s,
      receiptId: c,
      source: l,
      watermark: u,
      viewer: f,
    } = e,
    Cp_ = s === undefined ? Download : s,
    m = c === undefined ? null : c,
    h = l === undefined ? null : l,
    g = u === undefined ? null : u,
    _ = f === undefined ? null : f,
    y = photoAspectRatio(n);
  let b = {
    aspectRatio: y,
  };
  let w = g && <WatermarkOverlay settings={g} viewer={_} />;
  let D = (n.player_name || n.team_name) && (
    <p className="text-sm sm:text-2xs text-slate-500 truncate">
      {[n.player_name, n.team_name].filter(Boolean).join(" · ")}
    </p>
  );
  let O = m && (
    <Link
      to={`/purchases/${m}`}
      className="tap-area text-sm sm:text-2xs text-[#6cc255] hover:underline underline-offset-2 inline-flex items-center gap-1"
    >
      <Receipt className="w-3.5 h-3.5 sm:w-2.5 sm:h-2.5" />
      {h === "credit" ? "Credit from this receipt" : "View receipt"}
    </Link>
  );
  let A = a ? (
    <LoaderCircle className="w-4 h-4 sm:w-3 sm:h-3 animate-spin" />
  ) : (
    <Cp_ className="w-4 h-4 sm:w-3 sm:h-3" />
  );
  return (
    <div className="relative group overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
      <div className="relative" style={b}>
        <img
          src={n.preview_url}
          alt={n.filename}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {w}
      </div>
      <div className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-sm sm:text-xs text-slate-200 truncate">{n.filename}</p>
          {D}
          {O}
        </div>
        <button
          type="button"
          onClick={r}
          disabled={a}
          className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 min-h-11 pointer-fine:min-h-0 sm:py-1.5 bg-[#6cc255] text-slate-950 text-sm sm:text-2xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
        >
          {A}
          {o}
        </button>
      </div>
    </div>
  );
}
const U = [
  {
    code: "technical_error",
    label: "A download didn't work, or the file is broken",
  },
  {
    code: "bundle_unused",
    label: "I bought credits I haven't used",
  },
  {
    code: "quality_dispute",
    label: "The photos don't meet the agreed quality",
  },
  {
    code: "booking_cancel_early",
    label: "I need to cancel a booked session",
  },
  {
    code: "weather_closure",
    label: "The event was cancelled (weather, closure, etc.)",
  },
  {
    code: "other",
    label: "Something else",
  },
];
const W = [
  {
    value: "refund",
    label: "A refund",
  },
  {
    value: "replacement",
    label: "A working replacement file",
  },
  {
    value: "credits",
    label: "Credits on my account",
  },
  {
    value: "reschedule",
    label: "A reschedule",
  },
];
function RefundRequestForm({ orders: e = [], defaultEmail: t = "", defaultName: n = "" }) {
  let r = e.filter((e) => e?.status === "paid" || e?.status === "partially_refunded"),
    [a, o] = useState(false),
    [s, l] = useState(r[0]?.id || ""),
    [u, d] = useState("technical_error"),
    [f, p] = useState("refund"),
    [h, g] = useState(t),
    [v, y] = useState(""),
    [x, S] = useState(false),
    [C, w] = useState(false),
    [T, E] = useState("");
  if (!r.length) return null;
  let D = REFUND_REASONS_BY_CODE[u];
  return C ? (
    <div className="mt-10 p-4 rounded-xl border border-[#6cc255]/40 bg-[#6cc255]/10 flex items-start gap-3">
      <CircleCheck className="w-5 h-5 text-[#6cc255] shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-white">Request received</p>
        <p className="text-xs text-slate-300 mt-0.5">
          We've emailed you a confirmation and will reply within 2 business days.
        </p>
      </div>
    </div>
  ) : (
    <div className="mt-10 p-4 sm:p-5 rounded-xl border border-slate-800 bg-slate-900/40">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <p className="text-sm font-semibold text-white flex items-center gap-2">
            <TriangleAlert className="w-4 h-4 text-amber-400" />
            {" Something wrong with an order?"}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Tell us what happened and we'll sort it out — see the{" "}
            <Link to="/refund-policy" className="text-[#6cc255] underline underline-offset-2">
              Refund Policy
            </Link>
            {" for what each situation is worth."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => o((e) => !e)}
          className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer"
        >
          {a ? "Cancel" : "Request a refund"}
        </button>
      </div>
      {a && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            S(true);
            E("");
            try {
              await createRefundRequest({
                purchaseId: s || null,
                email: h,
                customerName: n,
                reasonCode: u,
                details: v,
                preferredOutcome: f,
              });
              w(true);
            } catch (e) {
              E(e.message || "Could not send your request");
            } finally {
              S(false);
            }
          }}
          className="mt-4 pt-4 border-t border-slate-800 space-y-3"
        >
          {r.length > 1 && (
            <div>
              <label className="block text-2xs font-semibold text-slate-300 mb-1">Which order?</label>
              <select
                value={s}
                onChange={(e) => l(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-[#6cc255] cursor-pointer"
              >
                {r.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.product_name}
                    {" · "}
                    {e.amount_total == null ? "—" : formatPrice(e.amount_total)}
                    {" · "}
                    {formatDate(e.paid_at || e.created_at)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-semibold text-slate-300 mb-1">What happened?</label>
              <select
                value={u}
                onChange={(e) => d(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-[#6cc255] cursor-pointer"
              >
                {U.map((e) => (
                  <option key={e.code} value={e.code}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-300 mb-1">What would you like?</label>
              <select
                value={f}
                onChange={(e) => p(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-[#6cc255] cursor-pointer"
              >
                {W.map((e) => (
                  <option key={e.value} value={e.value}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {D?.summary && (
            <p className="text-2xs text-slate-500 leading-relaxed">
              <span className="text-[#6cc255] font-bold">
                Policy §{D.section}
                {" — "}
              </span>
              {D.summary}
            </p>
          )}
          <div>
            <label className="block text-2xs font-semibold text-slate-300 mb-1">Your email</label>
            <input
              type="email"
              required
              value={h}
              onChange={(e) => g(e.target.value)}
              placeholder="The address that made the purchase"
              className="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
          <div>
            <label className="block text-2xs font-semibold text-slate-300 mb-1">Details</label>
            <textarea
              rows={4}
              required
              value={v}
              onChange={(e) => y(e.target.value)}
              placeholder="Which photos, any error message, and anything else that helps us find it."
              className="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] resize-none"
            />
          </div>
          {T && (
            <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {T}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={x}
              className="px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60"
            >
              {x ? "Sending…" : "Send request"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
function Purchases() {
  let { id: e } = useParams(),
    [n] = useSearchParams(),
    a = n.get("token"),
    o = n.get("checkout") === "success",
    { user: s, profile: l, loading: b } = useAuth();
  useSEO({
    title: "Your Downloads",
    path: `/purchases/${e}`,
    noindex: true,
  });
  let [x, C] = useState(null),
    [w, T] = useState(true),
    [E, P] = useState(""),
    [F, I] = useState(""),
    [z, V] = useState(false),
    [U, W] = useState(""),
    G = useRef(0),
    K = useCallback(async () => {
      let t = await getPurchase(e, a);
      return (C(t), t);
    }, [e, a]);
  useEffect(() => {
    if (b) return;
    let e = false;
    return (
      (async () => {
        T(true);
        P("");
        try {
          await K();
        } catch (t) {
          e || P(t.message || "Could not load this purchase");
        } finally {
          e || T(false);
        }
      })(),
      () => {
        e = true;
      }
    );
  }, [K, b]);
  useEffect(() => {
    if (x?.type !== "purchase" || x.purchase?.status !== "pending" || G.current >= ie) return;
    let e = setTimeout(() => {
      G.current += 1;
      K().catch(() => {});
    }, re);
    return () => clearTimeout(e);
  }, [x, K]);
  let q = async (e, t) => {
      I(e);
      W("");
      try {
        await t();
      } catch (e) {
        W(e.message || "Download failed");
      } finally {
        I("");
      }
    },
    ce = (t) =>
      q(t.id, async () => {
        let { downloadUrl: n, filename: r } = await downloadPurchasePhoto(e, t.id, a);
        await saveImage(n, r || t.filename);
        await K();
      }),
    le = (t) =>
      q(t.id, async () => {
        await redeemCredits(e, t.id, a);
        let n = await K(),
          { downloadUrl: r, filename: i } = await downloadPurchasePhoto(e, t.id, a);
        return (await saveImage(r, i || t.filename), n);
      }),
    ue = (e) =>
      q(e.id, async () => {
        let { downloadUrl: t, filename: n } = await requestDownload({
          photoId: e.id,
        });
        await saveImage(t, n || e.filename);
      }),
    de = async () => {
      V(true);
      W("");
      try {
        let t = await downloadPurchaseZip(e, {
            token: a,
            zipFilename: x?.purchase?.product_name || x?.gallery?.title || "photos",
          }),
          n = URL.createObjectURL(t),
          r = document.createElement("a");
        r.href = n;
        r.download = `${x?.gallery?.title || "photos"}.zip`;
        document.body.appendChild(r);
        r.click();
        r.remove();
        URL.revokeObjectURL(n);
        await K();
      } catch (e) {
        W(e.message || "Could not build the ZIP");
      } finally {
        V(false);
      }
    },
    J = x?.expiresAt ? x.gallery : null,
    fe = J && shouldShowWatermark(J) ? resolveWatermark(J) : null,
    pe = {
      username: l?.username,
      email: s?.email || x?.purchase?.email || null,
    },
    me = useCaptureGuard(!!J?.capture_guard_enabled);
  if (w || b)
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-slate-400">
        <LoaderCircle className="w-5 h-5 animate-spin mr-2" />
        {" Loading your purchase…"}
      </div>
    );
  if (E)
    return (
      <section className="touch-page min-h-[70vh] px-4 pt-24 pb-16 max-w-2xl mx-auto text-center">
        <TriangleAlert className="w-10 h-10 text-amber-400 mx-auto mb-4" />
        <h1 className="text-xl font-bold text-white mb-2">We couldn't open this page</h1>
        <p className="text-sm text-slate-400 mb-6">{E}</p>
        <p className="text-xs text-slate-500">
          Download links live in your receipt email. If you bought while signed in, your orders are on{" "}
          <Link to="/account" className="text-[#6cc255] underline underline-offset-2">
            your account
          </Link>
          .
        </p>
      </section>
    );
  if (x?.type === "history")
    return <PurchaseReceipt data={x} user={s} profile={l} onDownload={ue} busyPhotoId={F} actionError={U} />;
  let {
    purchase: Y,
    photos: X = [],
    selectable: he = [],
    gallery: Z,
    creditsRemaining: Q = 0,
    expiresAt: ge = null,
    expired: _e = false,
    downloadsRemaining: $ = null,
    downloadLimit: ve = null,
  } = x || {};
  return (
    <section className="touch-page w-full min-h-screen px-4 sm:px-8 pt-20 sm:pt-24 pb-16 text-slate-100">
      <div className="max-w-5xl mx-auto">
        <DownloadWindow expiresAt={ge} expired={_e} downloadsRemaining={$} downloadLimit={ve} />
        {o && Y?.status === "paid" && (
          <div className="mb-6 flex items-start gap-3 p-4 rounded-xl border border-[#6cc255]/40 bg-[#6cc255]/10">
            <CircleCheck className="w-5 h-5 text-[#6cc255] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Payment confirmed — thank you!</p>
              <p className="text-xs text-slate-300 mt-0.5">
                {"We emailed this link to "}
                {Y.email || "you"}. It works forever, no account needed.
              </p>
            </div>
          </div>
        )}
        {Y?.status === "pending" && (
          <div className="mb-6 flex items-start gap-3 p-4 rounded-xl border border-amber-500/40 bg-amber-500/10">
            <LoaderCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 animate-spin" />
            <div>
              <p className="text-sm font-semibold text-white">Confirming your payment…</p>
              <p className="text-xs text-slate-300 mt-0.5">
                This page updates itself as soon as Stripe confirms. You'll also get an email with this exact
                link.
              </p>
            </div>
          </div>
        )}
        <header className="mb-8">
          <p className="text-xs uppercase tracking-wider text-[#6cc255] font-semibold mb-1 flex items-center gap-2">
            <ShoppingBag className="w-3.5 h-3.5" />
            {" Your purchase"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">{Y?.product_name || "Photo download"}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm sm:text-xs text-slate-400">
            <B status={Y?.status} />
            {Y?.amount_total != null && <span>{formatPrice(Y.amount_total)}</span>}
            <span>{formatDate(Y?.paid_at || Y?.created_at)}</span>
            {Z && (
              <Link to={`/galleries/${Z.slug}`} className="text-[#6cc255] underline underline-offset-2">
                {Z.title}
              </Link>
            )}
            <span className="text-slate-600">
              {"Ref "}
              {Y?.id?.slice(0, 8)}
            </span>
          </div>
        </header>
        {U && (
          <p className="mb-4 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {U}
          </p>
        )}
        {Q > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-slate-800 bg-slate-900/40">
            <p className="text-sm font-semibold text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#6cc255]" />
              {Q}
              {" download"}
              {Q === 1 ? "" : "s"}
              {" left on this purchase"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Pick which photos to use them on below — each choice is permanent and downloadable forever.
            </p>
          </div>
        )}
        {X.length > 0 && (
          <>
            <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
              <h2 className="text-lg sm:text-sm font-bold text-white sm:uppercase sm:tracking-wider">
                {X.length === 1 ? "Your photo" : "Your photos"}
                {" ("}
                {X.length})
              </h2>
              <button
                type="button"
                onClick={de}
                disabled={z || _e || ($ != null && $ < X.length)}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-4 min-h-12 pointer-fine:min-h-0 sm:py-2 bg-[#6cc255] text-slate-950 text-base sm:text-xs font-bold rounded-xl sm:rounded-lg hover:bg-[#7ad362] disabled:opacity-50 cursor-pointer"
              >
                {z ? (
                  <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                {z ? "Zipping…" : `Download all ${X.length}`}
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mb-10">
              {X.map((e) => (
                <H
                  key={e.id}
                  photo={e}
                  busy={F === e.id}
                  label="Download"
                  action={() => ce(e)}
                  watermark={fe}
                  viewer={pe}
                />
              ))}
            </div>
          </>
        )}
        {Q > 0 && he.length > 0 && (
          <>
            <h2 className="text-lg sm:text-sm font-bold text-white sm:uppercase sm:tracking-wider mb-3">
              Choose your photos
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {he.map((e) => (
                <H
                  key={e.id}
                  photo={e}
                  busy={F === e.id}
                  label="Use 1"
                  icon={Coins}
                  action={() => le(e)}
                  watermark={fe}
                  viewer={pe}
                />
              ))}
            </div>
          </>
        )}
        {Y?.status === "paid" && !X.length && Q === 0 && (
          <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
            <Image className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-300">
              {Y.kind === "package"
                ? "Your session is booked and paid. We'll email you to confirm the final details, and your gallery link arrives after the shoot."
                : Y.credited_to_balance
                  ? `${Y.credits_granted} download credits were added to your account.`
                  : "This purchase has no downloadable files attached."}
            </p>
            {(Y.credited_to_balance || Y.kind === "package") && (
              <Link
                to="/galleries"
                className="inline-flex items-center justify-center mt-4 min-h-12 px-5 bg-[#6cc255] text-slate-950 text-sm font-bold rounded-xl"
              >
                Browse galleries
              </Link>
            )}
          </div>
        )}
        <RefundRequestForm
          orders={Y ? [Y] : []}
          defaultEmail={Y?.email || ""}
          defaultName={Y?.customer_name || ""}
        />
        <p className="mt-10 text-sm sm:text-2xs text-slate-500 flex items-center gap-1.5">
          <Lock className="w-4 h-4 sm:w-3 sm:h-3" />
          Keep this link private — anyone who has it can download these files.
        </p>
      </div>
      {me.obscured && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950 p-6">
          <div className="max-w-sm text-center">
            <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-white mb-1">Photos hidden</p>
            <p className="text-xs text-slate-400">{me.reason}</p>
            <p className="text-2xs text-slate-500 mt-3">
              Your downloads are unaffected — use the download buttons and the full-resolution files come
              through as normal.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
function PurchaseReceipt({ data: e, user: t, profile: n, onDownload: r, busyPhotoId: a, actionError: o }) {
  let { credits: s = 0, purchases: c = [], downloads: l = [], ledger: u = [] } = e,
    [d, f] = useState("receipts"),
    [p, m] = useState([]),
    [h, g] = useState(() => {
      if (typeof window > "u") return [];
      try {
        let e = window.localStorage.getItem("editgenlx-hidden-refund-claims");
        if (!e) return [];
        let t = JSON.parse(e);
        return Array.isArray(t) ? t : [];
      } catch {
        return [];
      }
    });
  useEffect(() => {
    typeof window < "u" && window.localStorage.setItem("editgenlx-hidden-refund-claims", JSON.stringify(h));
  }, [h]);
  useEffect(() => {
    if (!t) return;
    let e = true;
    return (
      getMyRefundRequests()
        .then(({ requests: t = [] }) => {
          e && m(t);
        })
        .catch(() => {
          e && m([]);
        }),
      () => {
        e = false;
      }
    );
  }, [t]);
  let v = useMemo(() => {
      let e = new Map();
      return (
        l.forEach((t) => {
          !t?.purchase_id || !t?.photos || e.has(t.purchase_id) || e.set(t.purchase_id, t.photos);
        }),
        e
      );
    }, [l]),
    y = p.filter((e) => !h.includes(e.id)),
    b = p.length - y.length;
  return (
    <section className="touch-page w-full min-h-screen px-4 sm:px-8 pt-20 sm:pt-24 pb-16 text-slate-100">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-wider text-[#6cc255] font-semibold mb-1 flex items-center gap-2">
            <Receipt className="w-3.5 h-3.5" />
            {" Purchase history"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">{getDisplayName(n, t, "Your Orders")}</h1>
        </header>
        <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
          <div className="grid grid-cols-2 w-full sm:w-auto sm:inline-flex items-center rounded-2xl sm:rounded-full border border-slate-800 bg-slate-900/60 p-1">
            <button
              type="button"
              onClick={() => f("receipts")}
              className={`min-h-11 pointer-fine:min-h-0 px-4 py-1.5 rounded-xl sm:rounded-full text-sm sm:text-2xs font-bold sm:uppercase sm:tracking-wider cursor-pointer transition-colors ${d === "receipts" ? "bg-[#6cc255] text-slate-950" : "text-slate-400 hover:text-[#6cc255]"}`}
            >
              Receipts
            </button>
            <button
              type="button"
              onClick={() => f("photos")}
              className={`min-h-11 pointer-fine:min-h-0 px-4 py-1.5 rounded-xl sm:rounded-full text-sm sm:text-2xs font-bold sm:uppercase sm:tracking-wider cursor-pointer transition-colors ${d === "photos" ? "bg-[#6cc255] text-slate-950" : "text-slate-400 hover:text-[#6cc255]"}`}
            >
              My photos
            </button>
          </div>
          <p className="text-sm sm:text-2xs text-slate-500">
            {d === "receipts" ? `${c.length} receipts` : `${l.length} photos`}
          </p>
        </div>
        <div className={`grid ${CREDITS_ENABLED ? "grid-cols-3" : "grid-cols-2"} gap-2 sm:gap-4 mb-8 sm:mb-10`}>
          {CREDITS_ENABLED && (
            <div className="p-3 sm:p-4 rounded-2xl sm:rounded-xl border border-[#6cc255]/40 bg-[#6cc255]/10">
              <p className="text-sm sm:text-xs text-slate-300 flex items-center gap-1.5">
                <Coins className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#6cc255] shrink-0" /> Credits
              </p>
              <p className="text-3xl font-extrabold text-[#6cc255] mt-1">{s}</p>
            </div>
          )}
          <div className="p-3 sm:p-4 rounded-2xl sm:rounded-xl border border-slate-800 bg-slate-900/40">
            <p className="text-sm sm:text-xs text-slate-400">Orders</p>
            <p className="text-3xl font-extrabold text-white mt-1">{c.length}</p>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl sm:rounded-xl border border-slate-800 bg-slate-900/40">
            <p className="text-sm sm:text-xs text-slate-400">Photos</p>
            <p className="text-3xl font-extrabold text-white mt-1">{l.length}</p>
          </div>
        </div>
        {o && (
          <p className="mb-4 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {o}
          </p>
        )}
        {p.length > 0 && (
          <div className="mb-10 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
              <h2 className="text-lg sm:text-sm font-bold text-white sm:uppercase sm:tracking-wider">
                Refund requests
              </h2>
              {b > 0 && (
                <button
                  type="button"
                  onClick={() => g([])}
                  className="min-h-11 pointer-fine:min-h-0 px-3 text-sm sm:text-2xs text-slate-300 hover:text-[#6cc255] transition-colors cursor-pointer"
                >
                  Show hidden ({b})
                </button>
              )}
            </div>
            <ul className="space-y-3">
              {y.map((e) => {
                let t = c.find((t) => t.id === e.purchase_id),
                  n = e.details?.trim(),
                  r = e.admin_notes?.trim(),
                  i =
                    e.status === "approved"
                      ? "Approved — the refund has been granted."
                      : e.status === "declined"
                        ? "Denied — the request was not approved."
                        : e.status === "resolved"
                          ? "Resolved — this request has been closed."
                          : e.status === "reviewing"
                            ? "In review — we are checking the order details."
                            : "Open — your request is waiting for a decision.",
                  a =
                    r ||
                    (e.status === "declined"
                      ? "We were unable to approve this request based on the order details we reviewed."
                      : e.status === "approved"
                        ? "This request was approved and the relevant refund or credit was issued."
                        : e.status === "resolved"
                          ? "This request has been closed and a final decision has been recorded."
                          : "No decision note has been added yet.");
                return (
                  <li key={e.id} className="rounded-xl border border-slate-800 bg-slate-950/40 p-3 sm:p-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                      <div>
                        <p className="text-sm sm:text-xs text-slate-300 sm:text-slate-400">
                          {t?.product_name || "Order refund request"}
                        </p>
                        <p className="text-sm sm:text-2xs text-slate-500">
                          {e.created_at ? formatDate(e.created_at) : "Requested recently"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <V status={e.status} />
                        <button
                          type="button"
                          onClick={() => g((t) => Array.from(new Set([...t, e.id])))}
                          className="min-h-11 pointer-fine:min-h-0 px-3 rounded-full border border-slate-700 sm:border-0 text-sm sm:text-3xs text-slate-400 hover:text-[#6cc255] transition-colors cursor-pointer"
                        >
                          Hide
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-200">{i}</p>
                    {n && (
                      <p className="mt-2 text-sm sm:text-xs text-slate-400 border-l border-slate-700 pl-3">
                        <span className="font-semibold text-slate-300">Your note:</span> {n}
                      </p>
                    )}
                    {(r ||
                      e.status === "declined" ||
                      e.status === "approved" ||
                      e.status === "resolved" ||
                      e.status === "reviewing" ||
                      e.status === "open") && (
                      <p className="mt-2 text-sm sm:text-xs text-slate-400 border-l border-slate-700 pl-3">
                        <span className="font-semibold text-slate-300">Decision:</span> {a}
                      </p>
                    )}
                    {e.resolved_at && (
                      <p className="mt-2 text-sm sm:text-2xs text-slate-500">
                        {"Decision date: "}
                        {formatDate(e.resolved_at)}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {d === "receipts" ? (
          <>
            <h2 className="text-lg sm:text-sm font-bold text-white sm:uppercase sm:tracking-wider mb-3">
              Orders
            </h2>
            {c.length === 0 ? (
              <p className="text-sm text-slate-400 mb-10">
                No orders yet.{" "}
                <Link to="/booking#downloads" className="text-[#6cc255] underline underline-offset-2">
                  See download bundles
                </Link>
                .
              </p>
            ) : (
              <>
                <ul className="sm:hidden mb-10 space-y-3">
                  {c.map((e) => {
                    let t = v.get(e.id)?.preview_url,
                      n = z(e.expires_at);
                    return (
                      <li key={e.id} className="p-3 rounded-xl border border-slate-800 bg-slate-900/40">
                        <div className="flex items-start gap-3">
                          <div className="w-20 h-20 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                            {t ? (
                              <img
                                src={t}
                                alt={e.product_name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-500">
                                <Receipt className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <p className="text-base font-semibold text-white truncate">{e.product_name}</p>
                              <B status={e.status} />
                            </div>
                            <dl className="text-sm text-slate-400 space-y-1">
                              <div className="flex justify-between gap-3">
                                <dt>Date</dt>
                                <dd className="text-slate-300">{formatDate(e.paid_at || e.created_at)}</dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt>Total</dt>
                                <dd className="text-slate-300">
                                  {e.amount_total == null ? "—" : formatPrice(e.amount_total)}
                                </dd>
                              </div>
                              {n && (
                                <div className="flex justify-between gap-3">
                                  <dt>Expires</dt>
                                  <dd className={e.expires_at ? "text-amber-300" : "text-slate-300"}>{n}</dd>
                                </div>
                              )}
                            </dl>
                          </div>
                        </div>
                        <Link
                          to={`/purchases/${e.id}`}
                          className="mt-3 inline-flex items-center justify-center w-full min-h-12 px-4 rounded-xl bg-slate-800 border border-slate-700 text-[#6cc255] text-sm font-bold"
                        >
                          Open receipt
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="hidden sm:block overflow-x-auto mb-10 rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/60 text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Preview</th>
                        <th className="px-3 py-2 font-semibold">Date</th>
                        <th className="px-3 py-2 font-semibold">Item</th>
                        <th className="px-3 py-2 font-semibold">Total</th>
                        <th className="px-3 py-2 font-semibold">Expiry</th>
                        <th className="px-3 py-2 font-semibold">Status</th>
                        <th className="px-3 py-2 font-semibold">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {c.map((e) => {
                        let t = v.get(e.id)?.preview_url,
                          n = z(e.expires_at);
                        return (
                          <tr key={e.id} className="text-slate-300 align-middle">
                            <td className="px-3 py-2">
                              <div className="w-14 h-14 overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                                {t ? (
                                  <img
                                    src={t}
                                    alt={e.product_name}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                                    <Receipt className="w-4 h-4" />
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {formatDate(e.paid_at || e.created_at)}
                            </td>
                            <td className="px-3 py-2">
                              {e.product_name}
                              {e.credits_granted > 0 && (
                                <span className="text-slate-500">
                                  {" · "}
                                  {e.credits_granted}
                                  {" credits"}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {e.amount_total == null ? "—" : formatPrice(e.amount_total)}
                            </td>
                            <td
                              className={`px-3 py-2 whitespace-nowrap ${e.expires_at ? "text-amber-300" : "text-slate-400"}`}
                            >
                              {n || "No expiry"}
                            </td>
                            <td className="px-3 py-2">
                              <B status={e.status} />
                            </td>
                            <td className="px-3 py-2">
                              <Link
                                to={`/purchases/${e.id}`}
                                className="text-[#6cc255] underline underline-offset-2"
                              >
                                Open
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {c.length > 0 && (
              <div className="mb-10 -mt-4">
                <RefundRequestForm orders={c} defaultEmail={t?.email || ""} />
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="text-lg sm:text-sm font-bold text-white sm:uppercase sm:tracking-wider mb-3">
              {l.length === 1 ? "Your photo" : "Your photos"}
              {" ("}
              {l.length})
            </h2>
            {l.length === 0 ? (
              <p className="text-sm text-slate-400">
                Photos you buy or unlock with a credit show up here — downloadable any time.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {l.map((e) => (
                  <H
                    key={e.id}
                    photo={e.photos}
                    busy={a === e.photos.id}
                    label="Download"
                    receiptId={e.purchase_id}
                    source={e.source}
                    action={() => r(e.photos)}
                  />
                ))}
              </div>
            )}
          </>
        )}
        {CREDITS_ENABLED && u.length > 0 && (
          <>
            <h2 className="text-lg sm:text-sm font-bold text-white sm:uppercase sm:tracking-wider mt-10 mb-3">
              Credit activity
            </h2>
            <ul className="space-y-2 list-none p-0">
              {u.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-900/40"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200 truncate">
                      {e.reason}
                      {e.photos?.filename && <span className="text-slate-500"> · {e.photos.filename}</span>}
                    </p>
                    <p className="text-sm text-slate-500">{formatDate(e.created_at)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${e.delta > 0 ? "text-[#6cc255]" : "text-slate-400"}`}>
                      {e.delta > 0 ? `+${e.delta}` : e.delta}
                    </p>
                    <p className="text-sm text-slate-500">balance {e.balance_after}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
export default Purchases;
