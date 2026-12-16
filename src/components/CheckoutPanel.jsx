import { loadStripe } from "@stripe/stripe-js";
import { CircleCheck, LoaderCircle, Lock, Tag, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { applyDiscountCode, createCheckoutSession } from "../lib/api.js";
import { formatPrice } from "../lib/pricing.js";
export function useCheckout() {
  let t = useNavigate(),
    [n, r] = useState(null),
    [i, a] = useState(""),
    [o, s] = useState(""),
    [c, l] = useState(false),
    u = useCallback(async (e, { key: t = "checkout" } = {}) => {
      s("");
      a(t);
      try {
        let t = await createCheckoutSession(e);
        return !t.clientSecret && t.url ? (window.location.assign(t.url), null) : (r(t), t);
      } catch (e) {
        return (s(e.message || "Could not start checkout"), null);
      } finally {
        a("");
      }
    }, []),
    f = useCallback(() => {
      n &&
        (l(true),
        setTimeout(() => {
          t(`/purchases/${n.purchaseId}?token=${encodeURIComponent(n.accessToken)}&checkout=success`);
        }, 1200));
    }, [t, n]),
    p = useCallback(() => {
      r(null);
      l(false);
    }, []);
  return {
    clientSecret: n?.clientSecret || null,
    purchaseId: n?.purchaseId || null,
    accessToken: n?.accessToken || null,
    amountTotal: n?.amountTotal ?? null,
    subtotalCents: n?.subtotalCents ?? null,
    discountCents: n?.discountCents ?? 0,
    discountCode: n?.discountCode ?? null,
    returnUrl: n?.returnUrl || null,
    busyKey: i,
    isBusy: !!i,
    error: o,
    setError: s,
    completed: c,
    start: u,
    complete: f,
    close: p,
  };
}
const V = null;
function getStripe() {
  // Publishable key only. STRIPE_PUBLISHABLE_KEY must be the same mode (live/test) as the server's secret key.
  return loadStripe(
    import.meta.env.STRIPE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
      "pk_test_51TyPlf9lHFUeMNahbmTqsi8qmPuTZLSDdi0UJpy06pKUeSHS4rN37wbWM5oTbEcv2qPEKJ9OsVtr6D2hHmdwpa7w00JfF7Vbeb",
  );
}
const STRIPE_APPEARANCE = {
  theme: "night",
  variables: {
    colorPrimary: "#6cc255",
    colorBackground: "#0a0e1f",
    colorText: "#f2ebda",
    colorTextSecondary: "#aaa697",
    colorTextPlaceholder: "#4d5373",
    colorDanger: "#f87171",
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    fontSizeBase: "16px",
    borderRadius: "12px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": {
      backgroundColor: "#121833",
      border: "1px solid #1e2544",
      boxShadow: "none",
    },
    ".Input:focus": {
      border: "1px solid #6cc255",
      boxShadow: "0 0 0 1px rgba(108, 194, 85, 0.4)",
    },
    ".Input--invalid": {
      border: "1px solid #f87171",
    },
    ".Label": {
      color: "#aaa697",
      fontWeight: "600",
    },
    ".Tab": {
      backgroundColor: "#121833",
      border: "1px solid #1e2544",
      color: "#cdc6b4",
    },
    ".Tab:hover": {
      color: "#f2ebda",
    },
    ".Tab--selected": {
      backgroundColor: "rgba(108, 194, 85, 0.1)",
      border: "1px solid #6cc255",
      color: "#6cc255",
    },
    ".Block": {
      backgroundColor: "#121833",
      border: "1px solid #1e2544",
    },
  },
};
const W = "text-slate-400 hover:text-[#6cc255] underline underline-offset-2";
function G() {
  return (
    <p className="mt-4 pt-4 border-t border-slate-800/80 text-2xs leading-relaxed text-slate-500 text-center">
      Payments are processed by Stripe. By paying you agree to Stripe's{" "}
      <a href="https://stripe.com/legal/end-users" target="_blank" rel="noreferrer" className={W}>
        Terms
      </a>
      ,{" "}
      <a href="https://stripe.com/privacy" target="_blank" rel="noreferrer" className={W}>
        Privacy Policy
      </a>{" "}
      and, if you use Link,{" "}
      <a href="https://link.com/terms" target="_blank" rel="noreferrer" className={W}>
        Link's terms
      </a>{" "}
      and{" "}
      <a href="https://link.com/privacy" target="_blank" rel="noreferrer" className={W}>
        privacy notice
      </a>
      , along with our own{" "}
      <Link to="/terms" target="_blank" className={W}>
        Terms
      </Link>
      {" and"}{" "}
      <Link to="/privacy" target="_blank" className={W}>
        Privacy Policy
      </Link>
      .
    </p>
  );
}
export function CheckoutPanel({
  clientSecret: e,
  onClose: t,
  onComplete: n,
  title: r = "Checkout",
  amountTotal: i = null,
  returnUrl: a = null,
  purchaseId: s = null,
  accessToken: d = null,
  subtotalCents: h = null,
  discountCents: g = 0,
  discountCode: _ = null,
}) {
  let v = typeof e == "string" && e.startsWith("pi_"),
    y = useRef(null),
    b = useRef(null),
    x = useRef(null),
    S = useRef(null),
    C = useRef(null),
    [w, T] = useState("loading"),
    [E, D] = useState(""),
    [O, k] = useState(false),
    [A, j] = useState(false),
    [M, N] = useState(false),
    [P, F] = useState(null),
    [I, L] = useState(""),
    [R, z] = useState(false),
    [V, W] = useState(false),
    [K, q] = useState(""),
    J = P?.amountTotal ?? i,
    Y = P?.subtotalCents ?? h ?? i,
    X = P ? P.discountCents : g || 0,
    Z = P ? P.code : _,
    Q = v && !!s,
    $ = async (e) => {
      W(true);
      q("");
      try {
        let t = await applyDiscountCode(s, {
          code: e,
          accessToken: d,
        });
        F({
          amountTotal: t.amountTotal,
          subtotalCents: t.subtotalCents,
          discountCents: t.discountCents,
          code: t.discount?.code || null,
        });
        e || L("");
        await C.current?.fetchUpdates?.();
      } catch (e) {
        q(e.message || "That code could not be applied.");
      } finally {
        W(false);
      }
    };
  return (
    useEffect(() => {
      let e = requestAnimationFrame(() => N(true));
      return () => cancelAnimationFrame(e);
    }, []),
    useEffect(() => {
      if (!e) return;
      let t = false;
      return (
        (async () => {
          try {
            let r = await getStripe();
            if (!r) throw Error("Payment form unavailable — publishable key is not configured.");
            if (t) return;
            if (((S.current = r), !v)) {
              let i = r.createEmbeddedCheckoutPage
                ? r.createEmbeddedCheckoutPage.bind(r)
                : r.initEmbeddedCheckout?.bind(r);
              if (!i) throw Error("This version of Stripe.js does not support embedded checkout.");
              let a = await i({
                clientSecret: e,
                onComplete: () => n?.(),
              });
              if (t) {
                a.destroy();
                return;
              }
              x.current = a;
              a.mount(y.current);
              T("ready");
              return;
            }
            let i = r.elements({
              clientSecret: e,
              appearance: STRIPE_APPEARANCE,
            });
            if (t) return;
            C.current = i;
            let o = i.create("expressCheckout", {
              buttonHeight: 48,
              layout: {
                maxColumns: 2,
                maxRows: 1,
                overflow: "auto",
              },
              buttonTheme: {
                applePay: "white",
                googlePay: "white",
              },
              buttonType: {
                applePay: "plain",
                googlePay: "plain",
              },
              paymentMethodOrder: ["apple_pay", "google_pay", "link"],
              paymentMethods: {
                applePay: "auto",
                googlePay: "auto",
                link: "auto",
                klarna: "never",
                amazonPay: "never",
                paypal: "never",
              },
            });
            o.on("ready", ({ availablePaymentMethods: e }) => {
              t || j(!!e);
            });
            o.on("confirm", async () => {
              let { error: t } = await r.confirmPayment({
                elements: i,
                clientSecret: e,
                confirmParams: a
                  ? {
                      return_url: a,
                    }
                  : {},
                redirect: "if_required",
              });
              t ? D(t.message || "Payment failed") : n?.();
            });
            o.mount(b.current);
            let s = i.create("payment", {
              layout: "tabs",
              paymentMethodOrder: ["card", "klarna", "cashapp"],
            });
            s.mount(y.current);
            x.current = s;
            T("ready");
          } catch (e) {
            t || (D(e.message || "Could not load the payment form"), T("error"));
          }
        })(),
        () => {
          t = true;
          try {
            x.current?.destroy();
          } catch {}
          x.current = null;
          C.current = null;
        }
      );
    }, [e, v, n, a]),
    useEffect(() => {
      let e = (e) => {
        e.key === "Escape" && !O && t?.();
      };
      document.addEventListener("keydown", e);
      let n = window.innerWidth - document.documentElement.clientWidth,
        r = document.body.style.overflow,
        i = document.body.style.paddingRight;
      return (
        (document.body.style.overflow = "hidden"),
        n > 0 && (document.body.style.paddingRight = `${n}px`),
        () => {
          document.removeEventListener("keydown", e);
          document.body.style.overflow = r;
          document.body.style.paddingRight = i;
        }
      );
    }, [t, O]),
    (
      <div
        className={`fixed inset-0 z-70 bg-black/85 backdrop-blur-sm flex items-start justify-center p-0 sm:px-4 sm:py-8 overflow-y-auto overscroll-contain transition-opacity duration-200 ${M ? "opacity-100" : "opacity-0"}`}
        onClick={O ? undefined : t}
        role="dialog"
        aria-modal="true"
        aria-label={r}
      >
        <div
          className="relative w-full min-h-full sm:min-h-0 sm:max-w-lg sm:my-auto bg-slate-950 sm:border border-slate-800 sm:rounded-2xl overflow-clip"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
            <div className="flex items-center gap-2 min-w-0">
              <Lock className="w-4 h-4 text-[#6cc255] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-snug wrap-break-word">{r}</p>
                <p className="text-2xs text-slate-500">Secured by Stripe · you stay on editgenlx.com</p>
              </div>
            </div>
            <button
              type="button"
              onClick={t}
              disabled={O}
              aria-label="Close checkout"
              className="w-11 h-11 flex items-center justify-center rounded-full text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0 disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative min-h-[22rem]">
            {w !== "ready" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400 p-6 text-center">
                {w === "loading" && (
                  <>
                    <LoaderCircle className="w-6 h-6 animate-spin text-[#6cc255]" />
                    <p className="text-xs">Loading secure payment form…</p>
                  </>
                )}
                {w === "error" && (
                  <>
                    <p className="text-sm text-red-300">{E}</p>
                    <button
                      type="button"
                      onClick={t}
                      className="px-4 min-h-11 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                let t = S.current,
                  r = C.current;
                if (!(!t || !r)) {
                  k(true);
                  D("");
                  try {
                    let { error: e, paymentIntent: i } = await t.confirmPayment({
                      elements: r,
                      confirmParams: a
                        ? {
                            return_url: a,
                          }
                        : {},
                      redirect: "if_required",
                    });
                    if (e) {
                      D(e.message || "Payment failed. Please check your details and try again.");
                      return;
                    }
                    i && ["succeeded", "processing"].includes(i.status) && n?.();
                  } catch (e) {
                    D(e.message || "Payment failed");
                  } finally {
                    k(false);
                  }
                }
              }}
              className={`p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-opacity duration-300 ${w === "ready" ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            >
              <div className={A && v ? "mb-5" : ""}>
                <div ref={b} />
                {A && v && (
                  <div className="flex items-center gap-3 mt-5">
                    <span className="h-px flex-1 bg-slate-800" />
                    <span className="text-2xs text-slate-500 uppercase tracking-wider">
                      or pay another way
                    </span>
                    <span className="h-px flex-1 bg-slate-800" />
                  </div>
                )}
              </div>
              <div ref={y} className={A && v ? "mt-5" : ""} />
              {Q && (
                <div className="mt-5 pt-5 border-t border-slate-800">
                  {Z ? (
                    <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#6cc255]/10 border border-[#6cc255]/30">
                      <span className="text-xs text-[#6cc255] font-semibold flex items-center gap-1.5 min-w-0">
                        <Tag className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{Z}</span>
                        <span className="text-slate-300 font-normal">−{formatPrice(X)}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => $(null)}
                        disabled={V}
                        className="text-2xs text-slate-400 hover:text-white cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ) : R ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={I}
                          onChange={(e) => L(e.target.value.toUpperCase())}
                          placeholder="Discount code"
                          autoComplete="off"
                          className="flex-1 min-w-0 min-h-11 px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-base sm:text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] uppercase tracking-wider"
                        />
                        <button
                          type="button"
                          onClick={() => $(I)}
                          disabled={V || !I.trim()}
                          className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer disabled:opacity-40"
                        >
                          {V ? "…" : "Apply"}
                        </button>
                      </div>
                      {K && <p className="text-2xs text-red-300">{K}</p>}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => z(true)}
                      className="text-xs text-slate-400 hover:text-[#6cc255] cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      Have a discount code?
                    </button>
                  )}
                  {X > 0 && (
                    <dl className="mt-3 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <dt>Subtotal</dt>
                        <dd>{formatPrice(Y)}</dd>
                      </div>
                      <div className="flex justify-between text-[#6cc255]">
                        <dt>Discount</dt>
                        <dd>−{formatPrice(X)}</dd>
                      </div>
                      <div className="flex justify-between text-white font-bold pt-1 border-t border-slate-800">
                        <dt>Total</dt>
                        <dd>{formatPrice(J)}</dd>
                      </div>
                    </dl>
                  )}
                </div>
              )}
              {v && (
                <>
                  {E && w === "ready" && (
                    <p className="mt-4 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                      {E}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={O}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 min-h-12 px-4 bg-[#6cc255] text-slate-950 text-sm font-bold rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.35)] hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer transition-colors"
                  >
                    {O && <LoaderCircle className="w-4 h-4 animate-spin" />}
                    {O ? "Processing…" : J == null ? "Pay now" : `Pay ${formatPrice(J)}`}
                  </button>
                  <p className="mt-3 text-2xs text-slate-500 text-center">
                    Your card details go straight to Stripe — they never touch our servers.
                  </p>
                </>
              )}
              <G />
            </form>
          </div>
        </div>
      </div>
    )
  );
}
export function CheckoutSuccess(e) {
  let { message: n, next = "downloads" } = e,
    r = n === undefined ? "Payment confirmed" : n;
  return (
    <div className="fixed inset-0 z-70 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-sm w-full text-center p-8 bg-slate-950 border border-[#6cc255]/40 rounded-2xl">
        <CircleCheck className="w-12 h-12 text-[#6cc255] mx-auto mb-4" />
        <p className="text-lg font-bold text-white mb-1">{r}</p>
        <p className="text-xs text-slate-400 flex items-center justify-center gap-2">
          <LoaderCircle className="w-3 h-3 animate-spin" />
          {` Taking you to your ${next}…`}
        </p>
      </div>
    </div>
  );
}
