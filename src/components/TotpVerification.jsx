import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { KeyRound, LoaderCircle, Mail, RefreshCw, Smartphone } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
const C = 6;
const re = 8;
const ie = 10;
const w = 30;
const T = "#6cc255";
const E = "#22c55e";
const D = "#ef4444";
const O = "Invalid code, check your authenticator app.";
const k = 44;
const A = 56;
const ae = 10;
const j = 314;
const M = 84;
function N(e) {
  return e * 54 + k / 2 - j / 2;
}
const P = Array.from(
  {
    length: C,
  },
  (e, t) => {
    let n = (-90 + (360 / C) * t) * (Math.PI / 180);
    return {
      x: M * Math.cos(n) - N(t),
      y: M * Math.sin(n),
    };
  },
);
const oe = {
  idle: {
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    opacity: 1,
  },
  orbit: (e) => ({
    ...P[e],
    scale: 0.82,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 240,
      damping: 22,
      delay: e * 0.03,
    },
  }),
  drop: {
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 320,
      damping: 26,
    },
  },
  vanish: (e) => ({
    scale: 0,
    opacity: 0,
    transition: {
      duration: 0.24,
      delay: e * 0.02,
    },
  }),
};
const se = {
  still: {
    rotate: 0,
  },
  spin: {
    rotate: 360,
    transition: {
      duration: 1.8,
      ease: "linear",
      repeat: 1 / 0,
    },
  },
};
const ce = {
  still: {
    rotate: 0,
  },
  spin: {
    rotate: -360,
    transition: {
      duration: 1.8,
      ease: "linear",
      repeat: 1 / 0,
    },
  },
};
function F(e) {
  let { filled: n, phase: r } = e,
    i = r === "success" ? E : r === "error" ? D : T;
  let o = n || r === "error" ? 1 : 0,
    c = n || r === "error" ? 1 : 0,
    l =
      r === "error"
        ? {
            strokeOpacity: [1, 0.25, 1, 0.25, 1],
          }
        : {
            strokeOpacity: 1,
          };
  let u = {
    pathLength: o,
    opacity: c,
    ...l,
  };
  let d =
    r === "error"
      ? {
          duration: 0.75,
          ease: "easeInOut",
        }
      : {
          duration: 0.28,
          ease: [0.4, 0, 0.2, 1],
        };
  let f = n || r === "error" ? `drop-shadow(0 0 5px ${i})` : "none",
    p = {
      filter: f,
    };
  return (
    <svg
      className="absolute inset-0 pointer-events-none overflow-visible"
      width={k}
      height={A}
      viewBox={`0 0 ${k} ${A}`}
      fill="none"
      aria-hidden="true"
    >
      <rect
        x={1.25}
        y={1.25}
        width={41.5}
        height={53.5}
        rx={11}
        stroke="currentColor"
        className="text-slate-800"
        strokeWidth={1.5}
      />
      <motion.rect
        x={1.25}
        y={1.25}
        width={41.5}
        height={53.5}
        rx={11}
        pathLength={1}
        stroke={i}
        strokeWidth={2}
        strokeLinecap="round"
        initial={false}
        animate={u}
        transition={d}
        style={p}
      />
    </svg>
  );
}
function I(e) {
  let { open: n } = e,
    r = {
      pathLength: 1,
      rotate: 0,
      y: 0,
    };
  let i = n
    ? {
        pathLength: 0.884,
        rotate: -7,
        y: -4,
      }
    : {
        pathLength: 1,
        rotate: 0,
        y: 0,
      };
  let a = {
      type: "spring",
      stiffness: 210,
      damping: 15,
      delay: 0.28,
    },
    o = {
      transformBox: "fill-box",
      transformOrigin: "0% 100%",
    };
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <motion.path
        d="M22 30 V22 a10 10 0 0 1 20 0 v8"
        stroke={E}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        initial={r}
        animate={i}
        transition={a}
        style={o}
      />
      <motion.rect
        x="16"
        y="30"
        width="32"
        height="22"
        rx="5"
        fill={E}
        initial={{
          scale: 0.6,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 18,
        }}
        style={{
          transformBox: "fill-box",
          transformOrigin: "50% 50%",
        }}
      />
      <motion.circle
        cx="32"
        cy="41"
        r="2.5"
        fill="#121833"
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          delay: 0.15,
        }}
      />
    </svg>
  );
}
function Cle_(e) {
  let { paused: n } = e,
    [r, i] = useState(L),
    a = () => {
      if (n) return;
      let e = setInterval(() => i(w - ((Date.now() / 1e3) % w)), 100);
      return () => clearInterval(e);
    },
    o = [n];
  useEffect(a, o);
  let s = 2 * Math.PI * 9,
    c = `inline-flex items-center gap-1.5 text-2xs tabular-nums ${r < 5 ? "text-amber-400" : "text-slate-500"}`;
  let u = s * (1 - r / w);
  let f = Math.ceil(r);
  return (
    <span className={c} title="Time left before your authenticator shows a new code">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle
          cx="11"
          cy="11"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-slate-800"
        />
        <circle
          cx="11"
          cy="11"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={s}
          strokeDashoffset={u}
          transform="rotate(-90 11 11)"
        />
      </svg>
      {f}s
    </span>
  );
}
function L() {
  return w - ((Date.now() / 1e3) % w);
}
export function TotpVerification({
  onSubmit: e,
  onSuccess: t,
  onCancel: n,
  allowRecoveryCode: r = true,
  sandbox: i = false,
  source: a = "authenticator",
  onResend: o,
  title: l = "Two-factor verification",
  description: u,
}) {
  let [d, g] = useState(() => Array(C).fill("")),
    [_, v] = useState(false),
    [y, b] = useState(""),
    [w, M] = useState("idle"),
    [N, P] = useState(""),
    [L, R] = useState(false),
    [ue, z] = useState(false),
    B = useRef([]),
    V = useRef(null),
    H = useAnimationControls(),
    U = useReducedMotion(),
    W = a === "email",
    de =
      u ||
      (W
        ? "We emailed you a 6-digit code. It expires in 10 minutes."
        : "Check your authenticator app for the 6-digit code."),
    G = w === "verifying" || w === "success",
    K = w === "verifying" && !U,
    q = _ ? y.length >= re : d.every(Boolean),
    J = useCallback(() => {
      _ ? V.current?.focus() : B.current[0]?.focus();
    }, [_]);
  useEffect(() => {
    let e = setTimeout(J, 0);
    return () => clearTimeout(e);
  }, [J]);
  let Y = useCallback(
      async (e) => {
        M("error");
        P(e || O);
        U ||
          (await new Promise((e) => setTimeout(e, 220)),
          await H.start({
            x: [0, -12, 11, -7, 5, 0],
            transition: {
              duration: 0.4,
              ease: "easeInOut",
            },
          }),
          await new Promise((e) => setTimeout(e, 220)));
        g(Array(C).fill(""));
        b("");
        M("idle");
        J();
      },
      [H, J, U],
    ),
    X = useCallback(
      async (n, { mock: r } = {}) => {
        M("verifying");
        P("");
        try {
          let i =
              r === undefined
                ? Promise.resolve(
                    e?.(n, {
                      recovery: _,
                    }),
                  )
                : Promise.resolve(r),
            [a] = await Promise.all([i, U ? Promise.resolve() : new Promise((e) => setTimeout(e, 900))]);
          if (!a) {
            await Y(O);
            return;
          }
          M("success");
          setTimeout(() => t?.(n), U ? 0 : 1200);
        } catch (e) {
          await Y(e?.message || O);
        }
      },
      [Y, e, t, _, U],
    ),
    Z = (e, t) => {
      g(e);
      t != null && B.current[t]?.focus();
      e.every((e) => e !== "") && X(e.join(""));
    },
    Q = (e, t = 0) => {
      let n = e
        .replace(/\D/g, "")
        .slice(0, C - t)
        .split("");
      if (!n.length) return;
      let r = [...d];
      n.forEach((e, n) => {
        r[t + n] = e;
      });
      Z(r, Math.min(t + n.length, 5));
    },
    fe = (e, t) => {
      if (G) return;
      let n = t.replace(/\D/g, "");
      if (!n) {
        Z(d.map((t, n) => (n === e ? "" : t)));
        return;
      }
      if (n.length > 1) {
        Q(n, e);
        return;
      }
      Z(
        d.map((t, r) => (r === e ? n : t)),
        e < 5 ? e + 1 : e,
      );
    },
    pe = (e, t) => {
      if (G) {
        t.preventDefault();
        return;
      }
      if (t.key === "Backspace") {
        if ((t.preventDefault(), d[e])) {
          Z(d.map((t, n) => (n === e ? "" : t)));
          return;
        }
        e > 0 &&
          Z(
            d.map((t, n) => (n === e - 1 ? "" : t)),
            e - 1,
          );
        return;
      }
      t.key === "ArrowLeft" && e > 0 && (t.preventDefault(), B.current[e - 1]?.focus());
      t.key === "ArrowRight" && e < 5 && (t.preventDefault(), B.current[e + 1]?.focus());
    },
    me = (e, t) => {
      if (G) return;
      let n = t.clipboardData?.getData("text") || "";
      /\d/.test(n) && (t.preventDefault(), Q(n, /\d{6}/.test(n) ? 0 : e));
    },
    he = (e) => {
      v(e);
      g(Array(C).fill(""));
      b("");
      P("");
      M("idle");
    },
    ge = async () => {
      R(true);
      P("");
      try {
        await o();
        z(true);
        setTimeout(() => z(false), 4e3);
      } catch (e) {
        P(e?.message || "Could not send another code.");
      } finally {
        R(false);
      }
    },
    $ = (e) => {
      G ||
        (g(["1", "2", "3", "4", "5", "6"]),
        X("123456", {
          mock: e,
        }));
    },
    _e = useMemo(() => (K || w === "success" ? 224 : A), [K, w]);
  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-6">
        <span className="inline-flex w-12 h-12 rounded-2xl bg-[#6cc255]/10 border border-[#6cc255]/30 items-center justify-center mb-3">
          {W ? (
            <Mail className="w-5 h-5 text-[#6cc255]" />
          ) : (
            <Smartphone className="w-5 h-5 text-[#6cc255]" />
          )}
        </span>
        <h2 className="text-xl font-extrabold text-white">{l}</h2>
        <p className="text-sm text-slate-400 mt-1.5">
          {_ ? "Enter one of your saved backup recovery codes." : de}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-5">
        {_ ? (
          <motion.div animate={H}>
            <input
              ref={V}
              type="text"
              inputMode="text"
              autoComplete="one-time-code"
              spellCheck={false}
              maxLength={ie}
              disabled={G}
              value={y}
              onChange={(e) => b(e.target.value.replace(/[^a-zA-Z0-9-]/g, "").toUpperCase())}
              onKeyDown={(e) => {
                e.key === "Enter" && q && !G && X(y);
              }}
              placeholder="XXXX-XXXX"
              aria-label="Backup recovery code"
              className={`w-full bg-slate-950/70 border rounded-xl text-center text-lg font-bold tracking-[0.25em] text-slate-100 placeholder-slate-700 py-3.5 focus:outline-none transition-colors disabled:opacity-60 ${w === "error" ? "border-red-500/60" : "border-slate-800 focus:border-[#6cc255]"}`}
            />
          </motion.div>
        ) : (
          <motion.div
            animate={{
              height: _e,
            }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 26,
            }}
            className="relative flex items-center justify-center"
            style={{
              height: A,
            }}
          >
            <motion.div animate={H} className="absolute inset-0 flex items-center justify-center">
              <motion.div
                variants={se}
                animate={K ? "spin" : "still"}
                className="relative flex items-center justify-center"
                style={{
                  width: j,
                  height: A,
                  gap: ae,
                }}
              >
                <AnimatePresence>
                  {w !== "success" &&
                    d.map((e, t) => (
                      <motion.div
                        key={t}
                        custom={t}
                        variants={oe}
                        initial="idle"
                        animate={K ? "orbit" : w === "success" ? "vanish" : "drop"}
                        exit="vanish"
                        className="relative shrink-0"
                        style={{
                          width: k,
                          height: A,
                        }}
                      >
                        <motion.div
                          variants={ce}
                          animate={K ? "spin" : "still"}
                          className="relative w-full h-full"
                        >
                          <F filled={!!e} phase={w} />
                          <input
                            ref={(e) => {
                              B.current[t] = e;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete={t === 0 ? "one-time-code" : "off"}
                            pattern="[0-9]*"
                            maxLength={1}
                            disabled={G}
                            value={e}
                            onChange={(e) => fe(t, e.target.value)}
                            onKeyDown={(e) => pe(t, e)}
                            onPaste={(e) => me(t, e)}
                            onFocus={(e) => e.target.select()}
                            aria-label={`Digit ${t + 1} of ${C}`}
                            className="absolute inset-0 w-full h-full bg-slate-950/70 rounded-xl text-center text-xl font-bold text-slate-100 caret-[#6cc255] focus:outline-none disabled:opacity-100 disabled:cursor-default"
                          />
                        </motion.div>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </motion.div>
            </motion.div>
            <AnimatePresence>
              {w === "success" && (
                <motion.div
                  key="unlocked"
                  initial={{
                    scale: 0.2,
                    opacity: 0,
                  }}
                  animate={{
                    scale: 1,
                    opacity: 1,
                  }}
                  exit={{
                    scale: 0.2,
                    opacity: 0,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 18,
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <span
                    className="relative flex items-center justify-center w-32 h-32 rounded-full"
                    style={{
                      backgroundColor: `${E}1a`,
                      boxShadow: `0 0 0 2px ${E}, 0 0 34px ${E}55`,
                    }}
                  >
                    <I open />
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 min-h-6">
        <AnimatePresence mode="wait">
          {N ? (
            <motion.p
              key="msg"
              initial={{
                opacity: 0,
                y: -4,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
              }}
              className="text-2xs text-red-400 flex-1"
            >
              {N}
            </motion.p>
          ) : w === "verifying" ? (
            <motion.p
              key="checking"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              className="text-2xs text-slate-400 flex items-center gap-1.5 flex-1"
            >
              <LoaderCircle className="w-3 h-3 animate-spin" />
              {" Verifying…"}
            </motion.p>
          ) : w === "success" ? (
            <motion.p
              key="done"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              className="text-2xs flex-1 font-semibold"
              style={{
                color: E,
              }}
            >
              Verified — signing you in
            </motion.p>
          ) : (
            <span key="spacer" className="flex-1" />
          )}
        </AnimatePresence>
        {!_ && !W && <Cle_ paused={G} />}
      </div>
      <div className="mt-5 flex flex-col items-center gap-2">
        {o && !_ && (
          <button
            type="button"
            onClick={ge}
            disabled={G || L}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6cc255] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${L ? "animate-spin" : ""}`} />
            {ue ? "Sent — check your inbox" : L ? "Sending…" : "Email me a new code"}
          </button>
        )}
        {r && (
          <button
            type="button"
            onClick={() => he(!_)}
            disabled={G}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6cc255] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <KeyRound className="w-3 h-3" />
            {_ ? `Use my ${W ? "emailed code" : "authenticator app"} instead` : "Use a recovery code"}
          </button>
        )}
        {_ && (
          <button
            type="button"
            onClick={() => X(y)}
            disabled={!q || G}
            className="w-full py-2.5 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl hover:bg-[#7ad362] transition-colors disabled:opacity-40 cursor-pointer"
          >
            Verify recovery code
          </button>
        )}
        {n && (
          <button
            type="button"
            onClick={n}
            disabled={w === "success"}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors disabled:opacity-50 cursor-pointer"
          >
            Back to login options
          </button>
        )}
      </div>
      {i && (
        <div className="mt-6 pt-4 border-t border-dashed border-slate-800">
          <p className="text-3xs uppercase tracking-wider text-slate-600 mb-2">Preview</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => $(true)}
              disabled={G}
              className="flex-1 px-3 py-2 rounded-lg text-2xs font-bold border border-[#22c55e]/50 text-[#22c55e] hover:bg-[#22c55e]/10 disabled:opacity-40 cursor-pointer"
            >
              Test Success
            </button>
            <button
              type="button"
              onClick={() => $(false)}
              disabled={G}
              className="flex-1 px-3 py-2 rounded-lg text-2xs font-bold border border-[#ef4444]/50 text-[#ef4444] hover:bg-[#ef4444]/10 disabled:opacity-40 cursor-pointer"
            >
              Test Failure
            </button>
          </div>
          <p className="mt-2 text-3xs text-slate-600">
            Fills 123456 and runs the full path without touching the network. Phase:{" "}
            <span
              style={{
                color: w === "success" ? E : w === "error" ? D : T,
              }}
            >
              {w}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
