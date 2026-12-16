import { Check, Eye, EyeOff, FingerprintPattern, LoaderCircle, MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { TotpVerification } from "../components/TotpVerification.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { sendEmailMfaCode, verifyEmailMfaCode } from "../lib/api.js";
import { rememberNextPath, safeNextPath, takeNextPath } from "../lib/authRedirect.js";
import { validatePassword } from "../lib/passwordPolicy.js";
import { AUTH_PROVIDERS } from "../lib/providerBrands.jsx";
import { useSEO } from "../lib/useSEO.js";
function SocialSignIn({ redirectTo: e, disabled: t, onError: n }) {
  let { signInWithProvider: r } = useAuth(),
    [i, a] = useState(""),
    o = async (t) => {
      a(t);
      n?.("");
      try {
        let { error: n } = await r(t, {
          redirectTo: e,
        });
        if (n) throw n;
      } catch (e) {
        n?.(e.message || `Could not continue with ${t}.`);
        a("");
      }
    };
  return (
    <div className="space-y-2.5">
      {AUTH_PROVIDERS.filter((e) => e.enabled).map((e) => (
        <button
          key={e.id}
          type="button"
          onClick={() => o(e.id)}
          disabled={t || !!i}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-slate-950/60 border border-slate-700 text-slate-100 text-sm font-semibold rounded-xl hover:border-[#6cc255] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {e.icon}
          {i === e.id ? `Redirecting to ${e.label}…` : `Continue with ${e.label}`}
        </button>
      ))}
    </div>
  );
}
const g = [
  {
    label: "8+ characters",
    test: (e) => e.length >= 8,
  },
  {
    label: "An uppercase letter",
    test: (e) => /[A-Z]/.test(e),
  },
  {
    label: "A number",
    test: (e) => /[0-9]/.test(e),
  },
  {
    label: "A special character",
    test: (e) => /[^A-Za-z0-9]/.test(e),
  },
];
function _(e, { email: t } = {}) {
  let n = e?.code || "",
    r = e?.message || "";
  return n === "invalid_credentials" || /invalid login credentials/i.test(r)
    ? {
        text: "That email and password don’t match. Check for typos, or reset your password.",
        action: "reset",
      }
    : n === "email_not_confirmed" || /email not confirmed/i.test(r)
      ? {
          text: `Confirm your email first — the link was sent to ${t || "your inbox"}.`,
          action: "resend",
        }
      : n === "user_already_exists" || /already registered|already exists/i.test(r)
        ? {
            text: "There’s already an account with that email.",
            action: "login",
          }
        : /rate limit|too many/i.test(n + r)
          ? {
              text: "Too many tries in a row. Wait a minute, then try again.",
            }
          : /failed to fetch|network/i.test(r)
            ? {
                text: "Can’t reach the server. Check your connection and try again.",
              }
            : {
                text: r || "Something went wrong. Please try again.",
              };
}
const v =
  "w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-base sm:text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] focus:ring-2 focus:ring-[#6cc255]/20 transition-colors";
const y = "block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider";
function Auth() {
  useSEO({
    title: "Sign In",
    path: "/login",
    noindex: true,
  });
  let [t] = useSearchParams(),
    [i, a] = useState(() => t.get("mode") !== "signup"),
    [s, f] = useState(false),
    [b, x] = useState(null),
    [S, C] = useState(""),
    [w, T] = useState("idle"),
    [E, D] = useState(""),
    [O, ue] = useState(""),
    [k, de] = useState(""),
    [A, fe] = useState(""),
    [j, pe] = useState(false),
    [M, N] = useState(false),
    [P, F] = useState(""),
    [I, L] = useState(null),
    [R, z] = useState(false),
    [B, V] = useState(false),
    H = useNavigate(),
    { signIn: me, signUp: he, supabase: U } = useAuth(),
    W = safeNextPath(t.get("next"));
  useEffect(() => {
    rememberNextPath(W);
  }, [W]);
  let G = () =>
      H(W || takeNextPath() || "/", {
        replace: true,
      }),
    K = (e) => {
      let t = _(e, {
        email: E,
      });
      F(t.text);
      x(t.action || null);
    },
    q = (e) => {
      a(e);
      F("");
      x(null);
    },
    J = async (e) => {
      T("sending");
      try {
        let { error: t } = await U.auth.resend({
          type: "signup",
          email: e,
        });
        if (t) throw t;
        T("sent");
      } catch (e) {
        T("idle");
        K(e);
      }
    },
    [Y, X] = useState(() => !!t.get("oauth")),
    [ge, Z] = useState(false);
  useEffect(() => {
    let e = false;
    return (
      (async () => {
        try {
          let t =
            window.PublicKeyCredential &&
            typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable == "function" &&
            (await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
          e || Z(!!t);
        } catch {
          e || Z(false);
        }
      })(),
      () => {
        e = true;
      }
    );
  }, []);
  let _e = `${window.location.origin}/login?oauth=1`,
    Q = async () => {
      let { data: e, error: t } = await U.auth.mfa.listFactors();
      if (t) throw t;
      let n = (e?.all || []).filter((e) => e.status === "verified"),
        r = n.find((e) => e.factor_type === "webauthn"),
        i = n.filter((e) => (e.factor_type || "totp") === "totp"),
        a = i[0],
        o = i.map((e) => e.id);
      if (r) {
        L({
          type: "webauthn",
          factorId: r.id,
          friendlyName: r.friendly_name || "your passkey",
          totpFactorId: a?.id || null,
          totpFactorIds: o,
        });
        return;
      }
      if (a) {
        let { data: e, error: t } = await U.auth.mfa.challenge({
          factorId: a.id,
        });
        if (t) throw t;
        L({
          type: "totp",
          factorId: a.id,
          challengeId: e.id,
          totpFactorIds: o,
        });
        return;
      }
      let s = await sendEmailMfaCode();
      if (s?.required) {
        L({
          type: "email",
          resendAfterSeconds: s.resendAfterSeconds,
        });
        return;
      }
      G();
    };
  useEffect(() => {
    if (!t.get("oauth")) return;
    let e = false;
    return (
      (async () => {
        let n = new URLSearchParams(window.location.hash.replace(/^#/, "")),
          r = n.get("error_description") || n.get("error") || t.get("error_description") || t.get("error"),
          {
            data: { session: i },
          } = await U.auth.getSession();
        if (!e) {
          if (r) {
            F(r.replace(/\+/g, " "));
            X(false);
            return;
          }
          if (!i) {
            F("That sign-in didn’t complete. Try again.");
            X(false);
            return;
          }
          try {
            await Q();
          } catch (t) {
            e || F(t.message || "Could not finish signing you in.");
          } finally {
            e || X(false);
          }
        }
      })(),
      () => {
        e = true;
      }
    );
  }, []);
  let ve = async (e) => {
      e.preventDefault();
      N(true);
      F("");
      x(null);
      try {
        if (i) {
          let { error: e } = await me(E.trim(), O);
          if (e) throw e;
          await Q();
        } else {
          let e = validatePassword(O);
          if (e) {
            F(e);
            N(false);
            return;
          }
          let { data: t, error: n } = await he(E.trim(), O, {
            full_name: k.trim(),
            phone: A,
            marketing_opt_in: j,
          });
          if (n) throw n;
          t?.session ? await Q() : (C(E.trim()), T("idle"));
        }
      } catch (e) {
        K(e);
      } finally {
        N(false);
      }
    },
    ye = async (e) => (await verifyEmailMfaCode(e), true),
    be = async () => {
      await sendEmailMfaCode({
        resend: true,
      });
    },
    xe = async () => {
      N(true);
      F("");
      try {
        let { error: e } = await U.auth.signInWithPasskey();
        if (e) throw e;
        await Q();
      } catch (e) {
        e?.name === "NotAllowedError" || /abort|cancel/i.test(e?.message || "")
          ? F("Passkey prompt was dismissed.")
          : /not enabled|experimental|404/i.test(e?.message || "")
            ? F("Passkeys aren’t switched on for this site yet.")
            : F(e.message || "That passkey could not be used.");
      } finally {
        N(false);
      }
    },
    Se = async (e) => {
      e.preventDefault();
      N(true);
      F("");
      try {
        let { error: e } = await U.auth.resetPasswordForEmail(E.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (e) throw e;
        V(true);
      } catch (e) {
        K(e);
      } finally {
        N(false);
      }
    },
    Ce = async () => {
      N(true);
      F("");
      try {
        let { error: e } = await U.auth.mfa.webauthn.authenticate({
          factorId: I.factorId,
        });
        if (e) throw e;
        G();
      } catch (e) {
        e?.name === "NotAllowedError" || /abort|cancel/i.test(e?.message || "")
          ? F("Passkey prompt was dismissed. Try again.")
          : F(e.message || "That passkey could not be verified.");
      } finally {
        N(false);
      }
    },
    we = async () => {
      N(true);
      F("");
      try {
        let { data: e, error: t } = await U.auth.mfa.challenge({
          factorId: I.totpFactorId,
        });
        if (t) throw t;
        L({
          type: "totp",
          factorId: I.totpFactorId,
          challengeId: e.id,
          totpFactorIds: I.totpFactorIds,
        });
      } catch (e) {
        F(e.message || "Could not switch to a code.");
      } finally {
        N(false);
      }
    },
    Te = async (e) => {
      let { error: t } = await U.auth.mfa.verify({
        factorId: I.factorId,
        challengeId: I.challengeId,
        code: e.trim(),
      });
      if (!t) return true;
      if (t.code === "mfa_verification_failed")
        for (let t of (I.totpFactorIds || []).filter((e) => e !== I.factorId)) {
          let { error: n } = await U.auth.mfa.challengeAndVerify({
            factorId: t,
            code: e.trim(),
          });
          if (!n) return true;
        }
      throw t;
    },
    $ = !I && !R && !Y && !S,
    Ee = Y
      ? "Signing You In"
      : S
        ? "Check Your Email"
        : R
          ? "Reset Password"
          : I
            ? "Two-Factor Verification"
            : i
              ? "Welcome Back"
              : "Create Your Account",
    De = Y
      ? "One moment — finishing up with your provider."
      : S
        ? "One more step and your account is ready."
        : R
          ? B
            ? `We sent a reset link to ${E}.`
            : "Enter your email and we’ll send you a reset link."
          : I
            ? "Enter the 6-digit code from your authenticator app."
            : i
              ? "Access your client galleries and downloads."
              : "Save favorites, buy downloads, and keep every gallery in one place.";
  return (
    <section className="touch-page w-full min-h-screen px-4 pt-20 pb-12 sm:py-24 text-slate-100 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />
      <div className="absolute w-96 h-96 bg-[#6cc255]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="relative w-full max-w-md p-5 sm:p-8 bg-slate-900/40 border border-slate-800/80 rounded-3xl shadow-xl backdrop-blur-md z-10">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-white">{Ee}</h1>
          <p className="text-sm text-slate-400 mt-1.5">{De}</p>
        </div>
        {$ && (
          <div
            role="tablist"
            aria-label="Account"
            className="grid grid-cols-2 p-1 mb-6 rounded-2xl bg-slate-950/60 border border-slate-800"
          >
            {[
              {
                login: true,
                label: "Log in",
              },
              {
                login: false,
                label: "Create account",
              },
            ].map((e) => (
              <button
                key={e.label}
                type="button"
                role="tab"
                aria-selected={i === e.login}
                onClick={() => q(e.login)}
                className={`min-h-11 rounded-xl text-sm font-bold transition-colors cursor-pointer touch-manipulation ${i === e.login ? "bg-[#6cc255] text-slate-950" : "text-slate-400 hover:text-white"}`}
              >
                {e.label}
              </button>
            ))}
          </div>
        )}
        {P && (
          <div
            role="alert"
            className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm text-center"
          >
            {P}
            {b && (
              <div className="mt-2 flex justify-center">
                {b === "reset" && (
                  <button
                    type="button"
                    onClick={() => {
                      z(true);
                      F("");
                      x(null);
                    }}
                    className="min-h-11 px-4 rounded-full bg-red-500/15 text-red-200 text-xs font-bold hover:bg-red-500/25 cursor-pointer"
                  >
                    Reset my password
                  </button>
                )}
                {b === "resend" && (
                  <button
                    type="button"
                    disabled={w !== "idle"}
                    onClick={() => J(E.trim())}
                    className="min-h-11 px-4 rounded-full bg-red-500/15 text-red-200 text-xs font-bold hover:bg-red-500/25 disabled:opacity-60 cursor-pointer"
                  >
                    {w === "sent" ? "Sent — check your inbox" : "Resend confirmation email"}
                  </button>
                )}
                {b === "login" && (
                  <button
                    type="button"
                    onClick={() => q(true)}
                    className="min-h-11 px-4 rounded-full bg-red-500/15 text-red-200 text-xs font-bold hover:bg-red-500/25 cursor-pointer"
                  >
                    Log in instead
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        {$ && (
          <>
            <SocialSignIn redirectTo={_e} disabled={M} onError={F} />
            {i && ge && (
              <button
                type="button"
                onClick={xe}
                disabled={M}
                className="mt-2.5 w-full min-h-12 flex items-center justify-center gap-2.5 bg-slate-950/60 border border-slate-700 text-slate-100 text-sm font-semibold rounded-xl hover:border-[#6cc255] transition-colors cursor-pointer disabled:opacity-50"
              >
                <FingerprintPattern className="w-4 h-4 text-[#6cc255]" />
                Use a passkey
              </button>
            )}
            <div className="flex items-center gap-3 my-6">
              <span className="h-px flex-1 bg-slate-800" />
              <span className="text-3xs uppercase tracking-wider text-slate-500">
                {"or "}
                {i ? "log in" : "sign up"}
                {" with email"}
              </span>
              <span className="h-px flex-1 bg-slate-800" />
            </div>
          </>
        )}
        {Y ? (
          <p className="flex items-center justify-center gap-2 text-sm text-slate-400 py-4">
            <LoaderCircle className="w-4 h-4 animate-spin" />
            {" Completing sign-in…"}
          </p>
        ) : S ? (
          <div className="text-center space-y-5">
            <span className="mx-auto flex w-16 h-16 items-center justify-center rounded-full bg-[#6cc255]/10">
              <MailCheck className="w-8 h-8 text-[#6cc255]" />
            </span>
            <p className="text-sm text-slate-300 leading-relaxed">
              We sent a confirmation link to <span className="font-semibold text-white break-all">{S}</span>.
              Tap it to finish creating your account — then you'll be signed in.
            </p>
            <p className="text-xs text-slate-500">Nothing there after a minute? Check spam or promotions.</p>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={w !== "idle"}
                onClick={() => J(S)}
                className="w-full min-h-12 inline-flex items-center justify-center gap-2 bg-slate-950/60 border border-slate-700 text-slate-100 text-sm font-semibold rounded-xl hover:border-[#6cc255] disabled:opacity-60 cursor-pointer"
              >
                {w === "sending" && <LoaderCircle className="w-4 h-4 animate-spin" />}
                {w === "sent" ? "Sent again — check your inbox" : "Resend the email"}
              </button>
              <button
                type="button"
                onClick={() => {
                  C("");
                  T("idle");
                  q(true);
                }}
                className="w-full min-h-12 text-sm text-slate-400 hover:text-[#6cc255] font-medium cursor-pointer"
              >
                Already confirmed? Log in
              </button>
            </div>
          </div>
        ) : R ? (
          B ? (
            <div className="text-center space-y-4">
              <span className="mx-auto flex w-16 h-16 items-center justify-center rounded-full bg-[#6cc255]/10">
                <MailCheck className="w-8 h-8 text-[#6cc255]" />
              </span>
              <p className="text-sm text-slate-300">Open the link in that email to choose a new password.</p>
              <button
                type="button"
                onClick={() => {
                  z(false);
                  V(false);
                }}
                className="min-h-11 px-3 text-sm text-[#6cc255] hover:underline font-medium cursor-pointer"
              >
                ← Back to log in
              </button>
            </div>
          ) : (
            <form onSubmit={Se} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className={y}>
                  Email address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="send"
                  placeholder="you@example.com"
                  value={E}
                  onChange={(e) => D(e.target.value)}
                  className={v}
                />
              </div>
              <button
                type="submit"
                disabled={M}
                className="w-full min-h-12 inline-flex items-center justify-center gap-2 bg-[#6cc255] text-slate-950 font-bold text-base rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all cursor-pointer disabled:opacity-60"
              >
                {M && <LoaderCircle className="w-4 h-4 animate-spin" />}
                {M ? "Sending…" : "Send reset link"}
              </button>
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => z(false)}
                  className="min-h-11 px-3 text-sm text-slate-400 hover:text-[#6cc255] transition-colors font-medium cursor-pointer"
                >
                  ← Back to log in
                </button>
              </div>
            </form>
          )
        ) : I?.type === "webauthn" ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-400 text-center">
              {"Confirm it's you with "}
              {I.friendlyName}.
            </p>
            <button
              type="button"
              autoFocus
              onClick={Ce}
              disabled={M}
              className="w-full min-h-12 bg-[#6cc255] text-slate-950 font-bold text-base rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all cursor-pointer disabled:opacity-50"
            >
              {M ? "Waiting for your device…" : "Use passkey"}
            </button>
            {I.totpFactorId && (
              <button
                type="button"
                onClick={we}
                disabled={M}
                className="w-full min-h-11 text-sm text-slate-400 hover:text-[#6cc255] underline cursor-pointer disabled:opacity-50"
              >
                Use a code from my authenticator app instead
              </button>
            )}
          </div>
        ) : I ? (
          <TotpVerification
            onSubmit={I.type === "email" ? ye : Te}
            onSuccess={G}
            onCancel={() => {
              L(null);
              F("");
            }}
            allowRecoveryCode={false}
            source={I.type === "email" ? "email" : "authenticator"}
            onResend={I.type === "email" ? be : undefined}
          />
        ) : (
          <form onSubmit={ve} className="space-y-4" noValidate={false}>
            {!i && (
              <div>
                <label htmlFor="auth-name" className={y}>
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  placeholder="Jane Doe"
                  value={k}
                  onChange={(e) => de(e.target.value)}
                  className={v}
                />
              </div>
            )}
            <div>
              <label htmlFor="auth-email" className={y}>
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete={i ? "username" : "email"}
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                placeholder="you@example.com"
                value={E}
                onChange={(e) => D(e.target.value)}
                className={v}
              />
            </div>
            {!i && (
              <div>
                <label htmlFor="auth-phone" className={y}>
                  {"Phone "}
                  <span className="normal-case tracking-normal font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  enterKeyHint="next"
                  placeholder="(555) 123-4567"
                  value={A}
                  onChange={(e) => fe(e.target.value)}
                  className={v}
                />
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className={`${y} mb-0`}>
                  Password
                </label>
                {i && (
                  <button
                    type="button"
                    onClick={() => {
                      z(true);
                      F("");
                      x(null);
                    }}
                    className="tap-area touch-exempt py-2 -my-2 text-xs text-slate-400 hover:text-[#6cc255] transition-colors font-medium touch-manipulation"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={s ? "text" : "password"}
                  required
                  autoComplete={i ? "current-password" : "new-password"}
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint={i ? "go" : "done"}
                  placeholder={i ? "Your password" : "Create a password"}
                  value={O}
                  onChange={(e) => ue(e.target.value)}
                  aria-describedby={i ? undefined : "password-rules"}
                  className={`${v} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => f((e) => !e)}
                  aria-label={s ? "Hide password" : "Show password"}
                  aria-pressed={s}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer touch-manipulation"
                >
                  {s ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {!i && (
                <ul id="password-rules" className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {g.map((e) => {
                    let t = e.test(O);
                    return (
                      <li
                        key={e.label}
                        className={`flex items-center gap-1.5 text-xs transition-colors ${t ? "text-[#6cc255]" : "text-slate-500"}`}
                      >
                        <span
                          className={`w-4 h-4 shrink-0 rounded-full flex items-center justify-center border transition-colors ${t ? "bg-[#6cc255] border-[#6cc255]" : "border-slate-600"}`}
                        >
                          {t && <Check className="w-3 h-3 text-slate-950" />}
                        </span>
                        {e.label}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {!i && (
              <label className="flex items-start gap-3 min-h-11 py-1 text-sm text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={j}
                  onChange={(e) => pe(e.target.checked)}
                  className="mt-0.5 w-5 h-5 shrink-0 accent-[#6cc255]"
                />
                Send me promos and seasonal booking offers
              </label>
            )}
            <button
              type="submit"
              disabled={M}
              className="w-full min-h-12 mt-1 inline-flex items-center justify-center gap-2 bg-[#6cc255] text-slate-950 font-bold text-base rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
            >
              {M && <LoaderCircle className="w-4 h-4 animate-spin" />}
              {M ? (i ? "Logging in…" : "Creating account…") : i ? "Log in" : "Create account"}
            </button>
            {!i && (
              <p className="text-xs text-slate-500 text-center">
                By creating an account you agree to our{" "}
                <Link to="/terms" className="tap-area underline hover:text-slate-300">
                  Terms
                </Link>
                {" and"}{" "}
                <Link to="/privacy" className="tap-area underline hover:text-slate-300">
                  Privacy Policy
                </Link>
                .
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
export default Auth;
