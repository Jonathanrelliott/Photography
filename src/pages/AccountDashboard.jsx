import {
  Bell,
  Camera,
  Check,
  ChevronRight,
  Coins,
  Copy,
  FingerprintPattern,
  Images,
  KeyRound,
  LayoutGrid,
  Link2,
  LoaderCircle,
  Lock,
  Mail,
  Receipt,
  Share2,
  ShieldCheck,
  ShieldPlus,
  Trash2,
  Unlink,
  User,
  UserCog,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getMe, getMyGalleries, setEmailMfaEnabled, updateMe } from "../lib/api.js";
import { loginPath } from "../lib/authRedirect.js";
import { formatDate } from "../lib/dates.js";
import { getDisplayName, initialOf } from "../lib/displayName.js";
import { CREDITS_ENABLED, PAYMENTS_ENABLED } from "../lib/features.js";
import { PASSWORD_RULES, validatePassword } from "../lib/passwordPolicy.js";
import { AUTH_PROVIDERS } from "../lib/providerBrands.jsx";
import { useSEO } from "../lib/useSEO.js";
function Cme_() {
  let { supabase: e, user: t } = useAuth(),
    [n, r] = useState(null),
    [i, a] = useState(""),
    [o, c] = useState(""),
    [l, u] = useState(""),
    d = useCallback(async () => {
      let { data: t, error: n } = await e.auth.getUserIdentities();
      if (n) {
        c(n.message);
        r([]);
        return;
      }
      r(t?.identities || []);
    }, [e]);
  useEffect(() => {
    if (!t) return;
    let n = false;
    return (
      (async () => {
        let { data: t, error: i } = await e.auth.getUserIdentities();
        if (!n) {
          if (i) {
            c(i.message);
            r([]);
            return;
          }
          r(t?.identities || []);
        }
      })(),
      () => {
        n = true;
      }
    );
  }, [t, e]);
  let p = (e) => (n || []).find((t) => t.provider === e),
    m = AUTH_PROVIDERS.filter((e) => e.enabled || p(e.id)),
    h = (e) => (n || []).filter((t) => t.provider !== e).length,
    g = async (t) => {
      a(t);
      c("");
      u("");
      try {
        let { error: n } = await e.auth.linkIdentity({
          provider: t,
          options: {
            redirectTo: `${window.location.origin}/account`,
          },
        });
        if (n) throw n;
      } catch (e) {
        c(
          /manual linking|not enabled/i.test(e.message || "")
            ? "Account linking is switched off for this site. Enable “Manual linking” in the Supabase dashboard first."
            : e.message || "Could not connect that account.",
        );
        a("");
      }
    },
    _ = async (t) => {
      let n = p(t);
      if (n) {
        a(t);
        c("");
        u("");
        try {
          let { error: r } = await e.auth.unlinkIdentity(n);
          if (r) throw r;
          await d();
          u(`Disconnected ${t}.`);
        } catch (e) {
          c(e.message || "Could not disconnect that account.");
        } finally {
          a("");
        }
      }
    };
  return (
    <div className="pt-5 mt-5 border-t border-slate-800">
      <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-1">
        <Link2 className="w-3.5 h-3.5 text-[#6cc255]" />
        {" Connected accounts"}
      </h3>
      <p className="text-2xs text-slate-500 mb-3">
        Sign in with one tap next time — and keep everything on this one account instead of starting a second
        one by signing in a different way.
      </p>
      {n === null ? (
        <p className="text-xs text-slate-500 flex items-center gap-2">
          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
          {" Checking…"}
        </p>
      ) : (
        <div className="space-y-2">
          {m.map((e) => {
            let t = p(e.id),
              n = i === e.id,
              r = !!t && h(e.id) === 0;
            return (
              <div
                key={e.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-lg"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {e.icon}
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-200">{e.label}</span>
                    {t && (
                      <span className="block text-2xs text-slate-500 truncate">
                        {t.identity_data?.email || "Connected"}
                      </span>
                    )}
                  </span>
                </span>
                {t ? (
                  <button
                    type="button"
                    onClick={() => _(e.id)}
                    disabled={n || r}
                    title={r ? "This is the only way into your account — set a password first." : undefined}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-700 text-2xs font-bold text-slate-300 rounded-lg hover:border-red-500/60 hover:text-red-300 disabled:opacity-40 disabled:hover:border-slate-700 disabled:hover:text-slate-300 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {n ? <LoaderCircle className="w-3 h-3 animate-spin" /> : <Unlink className="w-3 h-3" />}
                    Disconnect
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => g(e.id)}
                    disabled={n}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-700 text-2xs font-bold text-[#6cc255] rounded-lg hover:border-[#6cc255] disabled:opacity-50 cursor-pointer"
                  >
                    {n ? <LoaderCircle className="w-3 h-3 animate-spin" /> : <Link2 className="w-3 h-3" />}
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
      {o && <p className="mt-2 text-2xs text-red-400">{o}</p>}
      {l && <p className="mt-2 text-2xs text-[#6cc255]">{l}</p>}
    </div>
  );
}
function Che_() {
  let { supabase: e, user: t } = useAuth(),
    [n, r] = useState(null),
    [i, a] = useState(false),
    [o, s] = useState(false),
    [c, d] = useState(""),
    [p, m] = useState(""),
    [h, g] = useState(false),
    [_, v] = useState(""),
    y = useCallback(async () => {
      let { data: t, error: n } = await e.auth.passkey.list();
      if (n) {
        g(true);
        r([]);
        return;
      }
      g(false);
      r(t?.passkeys || t || []);
    }, [e]);
  useEffect(() => {
    if (!t) return;
    let e = false;
    return (
      (async () => {
        try {
          let t =
            window.PublicKeyCredential &&
            typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable == "function" &&
            (await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
          e || a(!!t);
        } catch {
          e || a(false);
        }
        e || (await y());
      })(),
      () => {
        e = true;
      }
    );
  }, [t, y]);
  let b = async () => {
      s(true);
      m("");
      try {
        let { error: t } = await e.auth.registerPasskey({
          friendlyName: _.trim() || `${navigator.platform || "This device"}`,
        });
        if (t) throw t;
        v("");
        await y();
      } catch (e) {
        e?.name === "NotAllowedError" || /abort|cancel/i.test(e?.message || "")
          ? m("Passkey setup was dismissed.")
          : m(e.message || "Could not add that passkey.");
      } finally {
        s(false);
      }
    },
    ee = async (t) => {
      d(t);
      m("");
      try {
        let { error: n } = await e.auth.passkey.delete({
          passkeyId: t,
        });
        if (n) throw n;
        await y();
      } catch (e) {
        m(e.message || "Could not remove that passkey.");
      } finally {
        d("");
      }
    };
  return (
    <div className="pt-5 mt-5 border-t border-slate-800">
      <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-1">
        <FingerprintPattern className="w-3.5 h-3.5 text-[#6cc255]" />
        {" Passkeys"}
      </h3>
      <p className="text-2xs text-slate-500 mb-3">
        Sign in with your fingerprint, face or device PIN — no password to type or remember. Add one per
        device you use.
      </p>
      {h ? (
        <p className="text-2xs text-amber-400">Passkeys aren't switched on for this site yet.</p>
      ) : n === null ? (
        <p className="text-xs text-slate-500 flex items-center gap-2">
          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
          {" Checking…"}
        </p>
      ) : (
        <>
          {n.length > 0 && (
            <ul className="space-y-2 mb-3">
              {n.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-lg"
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-200 truncate">
                      {e.friendly_name || e.friendlyName || "Passkey"}
                    </span>
                    {(e.created_at || e.last_used_at) && (
                      <span className="block text-2xs text-slate-500">
                        {e.last_used_at
                          ? `Last used ${formatDate(e.last_used_at)}`
                          : `Added ${formatDate(e.created_at)}`}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => ee(e.id)}
                    disabled={c === e.id}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-700 text-2xs font-bold text-slate-300 rounded-lg hover:border-red-500/60 hover:text-red-300 disabled:opacity-50 cursor-pointer"
                  >
                    {c === e.id ? (
                      <LoaderCircle className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          {i ? (
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                value={_}
                onChange={(e) => v(e.target.value)}
                placeholder="Name this device (optional)"
                className="flex-1 min-w-40 px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]"
              />
              <button
                type="button"
                onClick={b}
                disabled={o}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 border border-slate-600 text-[#6cc255] text-2xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-50 cursor-pointer"
              >
                {o ? (
                  <LoaderCircle className="w-3 h-3 animate-spin" />
                ) : (
                  <FingerprintPattern className="w-3 h-3" />
                )}
                {o ? "Waiting for your device…" : "Add a passkey"}
              </button>
            </div>
          ) : (
            <p className="text-2xs text-slate-500">
              This device doesn't offer a fingerprint, face or PIN unlock for websites.
            </p>
          )}
        </>
      )}
      {p && <p className="mt-2 text-2xs text-red-400">{p}</p>}
    </div>
  );
}
function Cge_({ enabled: e, email: t, onChange: n }) {
  let [r, i] = useState(false),
    [a, o] = useState("");
  return (
    <div className="flex items-start justify-between gap-3 px-3 py-3 bg-slate-950/60 border border-slate-800 rounded-lg">
      <span className="flex items-start gap-2.5 min-w-0">
        <Mail className="w-4 h-4 text-[#6cc255] shrink-0 mt-0.5" />
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-200">Email verification code</span>
          <span className="block text-2xs text-slate-500 mt-0.5">
            {e
              ? `Signing in on a new device sends a 6-digit code to ${t || "your email"}.`
              : "Ask for a 6-digit code by email when signing in on a new device."}
          </span>
          {a && <span className="block text-2xs text-red-400 mt-1">{a}</span>}
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={e}
        aria-label="Email verification code at sign-in"
        onClick={async () => {
          let t = !e;
          i(true);
          o("");
          try {
            let e = await setEmailMfaEnabled(t);
            n?.(e.emailMfaEnabled);
          } catch (e) {
            o(e.message || "Could not change that setting.");
          } finally {
            i(false);
          }
        }}
        disabled={r}
        className={`shrink-0 relative w-11 h-6 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${e ? "bg-[#6cc255]" : "bg-slate-700"}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all flex items-center justify-center ${e ? "left-[22px]" : "left-0.5"}`}
        >
          {r && <LoaderCircle className="w-3 h-3 animate-spin text-slate-600" />}
        </span>
      </button>
    </div>
  );
}
const _e = [
  {
    code: "en",
    label: "English",
  },
  {
    code: "es",
    label: "Spanish",
  },
  {
    code: "fr",
    label: "French",
  },
  {
    code: "de",
    label: "German",
  },
  {
    code: "pt",
    label: "Portuguese",
  },
  {
    code: "zh",
    label: "Chinese",
  },
];
const ve = (() => {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return [
      "UTC",
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
      "Europe/London",
      "Europe/Paris",
      "Asia/Tokyo",
      "Australia/Sydney",
    ];
  }
})();
const ye = [
  {
    key: "overview",
    label: "Overview",
    icon: LayoutGrid,
  },
  {
    key: "profile",
    label: "Profile",
    icon: UserCog,
  },
  {
    key: "security",
    label: "Security",
    icon: ShieldCheck,
  },
];
const O = "p-5 sm:p-7 bg-slate-900/40 border border-slate-800 rounded-3xl";
const k = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5";
const A =
  "w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-base sm:text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] focus:ring-2 focus:ring-[#6cc255]/20";
function Cbe_(e) {
  let { icon: Cn_, checked: r, onChange: i, title: a, detail: o } = e;
  let d = (e) => i(e.target.checked);
  return (
    <label className="flex items-center gap-3 min-h-16 px-4 py-3 rounded-2xl border border-slate-800 bg-slate-950/40 cursor-pointer hover:border-slate-700">
      <Cn_ className="w-5 h-5 text-slate-500 shrink-0" />
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-semibold text-slate-100">{a}</span>
        <span className="block text-sm text-slate-500">{o}</span>
      </span>
      <input type="checkbox" className="peer sr-only" checked={r} onChange={d} />
      <span
        aria-hidden="true"
        className="relative shrink-0 w-12 h-7 rounded-full bg-slate-700 transition-colors peer-checked:bg-[#6cc255] peer-focus-visible:ring-2 peer-focus-visible:ring-[#6cc255]/50 after:absolute after:top-1 after:left-1 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}
function Cxe_(e) {
  let { busy: n, saved: r, label: i } = e,
    a = n && <LoaderCircle className="w-4 h-4 animate-spin" />;
  let s = n ? "Saving…" : i;
  let l = r && (
    <span className="inline-flex items-center gap-1 text-sm text-[#6cc255]">
      <Check className="w-4 h-4" />
      {" Saved"}
    </span>
  );
  return (
    <div className="flex items-center gap-3">
      <button
        type="submit"
        disabled={n}
        className="min-h-12 px-6 inline-flex items-center justify-center gap-2 bg-[#6cc255] text-slate-950 text-sm font-bold rounded-xl hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
      >
        {a}
        {s}
      </button>
      {l}
    </div>
  );
}
function j(e, t) {
  switch (e?.code) {
    case "insufficient_aal":
      return "Confirm with a code from your authenticator app first.";
    case "mfa_factor_name_conflict":
      return "An unfinished setup was in the way and has been cleared. Try again.";
    case "mfa_verification_failed":
      return "That code didn’t match. Check the time on your phone is set automatically, then use the newest code.";
    case "mfa_challenge_expired":
      return "That code expired. Enter the newest one from your app.";
    case "mfa_totp_enroll_not_enabled":
    case "mfa_totp_verify_not_enabled":
      return "Authenticator apps are switched off for this site (Supabase → Authentication → MFA).";
    default:
      return e?.message || t;
  }
}
function AccountDashboard() {
  useSEO({
    title: "My Account",
    path: "/account",
    noindex: true,
  });
  let { user: e, loading: t, supabase: r, refreshProfile: i } = useAuth(),
    a = e?.identities || [],
    s = a.some((e) => e.provider === "email"),
    l = a.filter((e) => e.provider !== "email").map((e) => e.provider),
    [u, m] = useState(null),
    [y, ce] = useState([]),
    [fe, C] = useState(true),
    [w, T] = useState(""),
    [M, Se] = useState(""),
    [Ce, we] = useState(false),
    [Te, N] = useState(false),
    [Ee, De] = useState(""),
    [Oe, ke] = useState(""),
    [Ae, je] = useState(""),
    [Me, Ne] = useState("en"),
    [Pe, Fe] = useState("UTC"),
    [Ie, Le] = useState(true),
    [Re, ze] = useState(false),
    [Be, Ve] = useState(false),
    [He, P] = useState(false),
    [F, Ue] = useState(""),
    [We, Ge] = useState(false),
    [Ke, I] = useState(""),
    [qe, Je] = useState(""),
    [Ye, Xe] = useState([]),
    [Ze, Qe] = useState(false),
    [L, R] = useState(null),
    [$e, z] = useState(""),
    [B, V] = useState(false),
    [et, H] = useState(""),
    [U, tt] = useState(() => {
      let e = typeof window < "u" ? window.location.hash.slice(1) : "";
      return ye.some((t) => t.key === e) ? e : "overview";
    }),
    W = (e) => {
      tt(e);
      window.history.replaceState(null, "", `#${e}`);
    },
    [G, K] = useState(null),
    [q, J] = useState(""),
    [nt, rt] = useState(false),
    [Y, it] = useState(false),
    [at, ot] = useState("");
  useEffect(() => {
    if (t || !e) return;
    let n = false;
    return (
      (async () => {
        C(true);
        T("");
        try {
          let [{ profile: e }, { galleries: t }] = await Promise.all([getMe(), getMyGalleries()]);
          if (n) return;
          m(e);
          ce(t || []);
          Se(e.username || "");
          ke(e.full_name || "");
          je(e.phone || "");
          Ne(e.language || "en");
          Fe(e.timezone || "UTC");
          Le(e.email_notifications);
          ze(e.marketing_opt_in);
        } catch (e) {
          n || T(e.message || "Could not load your account");
        } finally {
          n || C(false);
        }
      })(),
      () => {
        n = true;
      }
    );
  }, [t, e]);
  let X = Ye.filter((e) => (e.factor_type || "totp") === "totp"),
    Z = Ye.filter((e) => e.factor_type === "webauthn"),
    Q = X.some((e) => e.status === "verified"),
    $ = async () => {
      Qe(true);
      try {
        let { data: e, error: t } = await r.auth.mfa.listFactors();
        if (t) throw t;
        Xe(e?.all || e?.totp || []);
      } catch (e) {
        H(e.message || "Could not load two-factor status");
      } finally {
        Qe(false);
      }
    };
  useEffect(() => {
    let n = false;
    return (
      (async () => {
        if (!(t || !e)) {
          await $();
          try {
            let e =
              window.PublicKeyCredential &&
              typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable == "function" &&
              (await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
            n || rt(!!e);
          } catch {
            n || rt(false);
          }
        }
      })(),
      () => {
        n = true;
      }
    );
  }, [t, e]);
  let st = async (e) => {
      e.preventDefault();
      we(true);
      N(false);
      De("");
      try {
        let { profile: e } = await updateMe({
          username: M,
        });
        m(e);
        i();
        N(true);
        setTimeout(() => N(false), 2e3);
      } catch (e) {
        De(e.message || "Could not save username");
      } finally {
        we(false);
      }
    },
    ct = async (e) => {
      e.preventDefault();
      Ve(true);
      P(false);
      T("");
      try {
        let { profile: e } = await updateMe({
          full_name: Oe,
          phone: Ae,
          language: Me,
          timezone: Pe,
          email_notifications: Ie,
          marketing_opt_in: Re,
        });
        m(e);
        P(true);
        setTimeout(() => P(false), 2e3);
      } catch (e) {
        T(e.message || "Could not save profile");
      } finally {
        Ve(false);
      }
    },
    lt = async (e) => {
      e.preventDefault();
      let t = validatePassword(F);
      if (t) {
        I(t);
        return;
      }
      Ge(true);
      I("");
      try {
        let { error: e } = await r.auth.updateUser({
          password: F,
        });
        if (e) throw e;
        I("Password updated.");
        Ue("");
      } catch (e) {
        I(e.message || "Could not update password");
      } finally {
        Ge(false);
      }
    },
    ut = async (e) => {
      let t = `${window.location.origin}/galleries/${e}`;
      try {
        await navigator.clipboard.writeText(t);
        Je(e);
        setTimeout(() => Je(""), 1500);
      } catch {}
    },
    dt = async () => {
      it(true);
      H("");
      try {
        let { error: e } = await r.auth.mfa.webauthn.register({
          friendlyName: at.trim() || `Passkey · ${new Date().toLocaleDateString()}`,
        });
        if (e) throw e;
        ot("");
        await $();
      } catch (e) {
        e?.name === "NotAllowedError" || /abort|cancel/i.test(e?.message || "")
          ? H("Passkey setup was cancelled.")
          : H(e.message || "Could not add a passkey on this device.");
      } finally {
        it(false);
      }
    },
    ft = async (e, t) => {
      H("");
      let { data: n, error: i } = await r.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!i && n?.currentLevel !== "aal2" && n?.nextLevel === "aal2") {
        K({
          label: e,
          action: t,
        });
        J("");
        return;
      }
      await t();
    },
    pt = async (e) => {
      e.preventDefault();
      V(true);
      H("");
      try {
        let e = X.filter((e) => e.status === "verified");
        if (!e.length) throw Error("No authenticator app is set up to confirm with.");
        let t = null;
        for (let n of e) {
          let { error: e } = await r.auth.mfa.challengeAndVerify({
            factorId: n.id,
            code: q.trim(),
          });
          if (((t = e), !e)) break;
        }
        if (t) throw t;
        let n = G;
        K(null);
        J("");
        await n.action();
      } catch (e) {
        H(j(e, "Could not confirm that code."));
      } finally {
        V(false);
      }
    },
    mt = async () => {
      let e = Z.find((e) => e.status === "verified");
      if (e) {
        V(true);
        H("");
        try {
          let { error: t } = await r.auth.mfa.webauthn.authenticate({
            factorId: e.id,
          });
          if (t) throw t;
          let n = G;
          K(null);
          await n.action();
        } catch (e) {
          H(j(e, "That passkey could not be verified."));
        } finally {
          V(false);
        }
      }
    },
    ht = () =>
      ft("add an authenticator app", async () => {
        V(true);
        H("");
        try {
          for (let e of X.filter((e) => e.status !== "verified"))
            await r.auth.mfa
              .unenroll({
                factorId: e.id,
              })
              .catch(() => {});
          let { data: e, error: t } = await r.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: `Authenticator app · ${new Date().toLocaleString()}`,
          });
          if (t) throw t;
          R({
            factorId: e.id,
            qrCode: e.totp.qr_code,
            secret: e.totp.secret,
          });
        } catch (e) {
          H(j(e, "Could not start two-factor setup"));
        } finally {
          V(false);
          $();
        }
      }),
    gt = async () => {
      if (L?.factorId)
        try {
          await r.auth.mfa.unenroll({
            factorId: L.factorId,
          });
        } catch {}
      R(null);
      z("");
    },
    _t = async (e) => {
      if ((e.preventDefault(), L)) {
        V(true);
        H("");
        try {
          let { data: e, error: t } = await r.auth.mfa.challenge({
            factorId: L.factorId,
          });
          if (t) throw t;
          let { error: n } = await r.auth.mfa.verify({
            factorId: L.factorId,
            challengeId: e.id,
            code: $e.trim(),
          });
          if (n) throw n;
          R(null);
          z("");
          await $();
        } catch (e) {
          H(j(e, "Invalid code. Try again."));
        } finally {
          V(false);
        }
      }
    },
    vt = async (e) => {
      let t = async () => {
        V(true);
        H("");
        try {
          let { error: t } = await r.auth.mfa.unenroll({
            factorId: e.id,
          });
          if (t) throw t;
        } catch (e) {
          H(j(e, "Could not remove that authenticator"));
        } finally {
          V(false);
          await $();
        }
      };
      return e.status === "verified" ? ft(`remove “${e.friendly_name || "this authenticator"}”`, t) : t();
    },
    yt = initialOf(getDisplayName(u, e, e?.email || "A"));
  let credits = u?.download_credits ?? 0;
  let bt = Q || Z.some((e) => e.status === "verified") || !!u?.email_mfa_enabled;
  return !t && !e ? (
    <section className="touch-page w-full min-h-screen px-4 pt-20 pb-16 text-slate-100 flex items-center justify-center">
      <div className="w-full max-w-sm text-center p-6 sm:p-8 rounded-3xl border border-slate-800 bg-slate-900/40">
        <span className="mx-auto mb-4 flex w-16 h-16 items-center justify-center rounded-full bg-[#6cc255]/10">
          <User className="w-8 h-8 text-[#6cc255]" />
        </span>
        <h1 className="text-2xl font-extrabold text-white mb-2">Your account</h1>
        <p className="text-sm text-slate-400 mb-6">
          Sign in to see your galleries{CREDITS_ENABLED ? ", credits" : ""}
          {" and purchases."}
        </p>
        <div className="grid gap-2.5">
          <Link
            to={loginPath("/account")}
            className="min-h-12 inline-flex items-center justify-center rounded-xl bg-[#6cc255] text-slate-950 text-base font-bold hover:bg-[#7ad362]"
          >
            Log in
          </Link>
          <Link
            to={loginPath("/account", {
              signup: true,
            })}
            className="min-h-12 inline-flex items-center justify-center rounded-xl border border-slate-700 text-slate-100 text-base font-semibold hover:border-[#6cc255]"
          >
            Create an account
          </Link>
        </div>
      </div>
    </section>
  ) : (
    <section className="touch-page w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100">
      <div className="max-w-5xl mx-auto">
        <header className="relative overflow-hidden rounded-3xl border border-slate-800 bg-linear-to-br from-slate-900/80 to-slate-950 p-5 sm:p-8 mb-5">
          <div
            className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#6cc255]/10 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative flex items-center gap-4 sm:gap-5">
            <span className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#6cc255] text-slate-950 text-2xl sm:text-3xl font-black flex items-center justify-center shadow-[0_0_30px_rgba(108,194,85,0.35)]">
              {yt}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight truncate">
                {getDisplayName(u, e, "My Account")}
              </h1>
              <p className="text-sm sm:text-base text-slate-400 truncate">
                {u?.username ? `@${u.username} · ` : ""}
                {e?.email}
              </p>
            </div>
            {u?.isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex shrink-0 items-center gap-2 min-h-11 px-4 bg-slate-900 border border-slate-700 text-[#6cc255] text-sm font-bold rounded-xl hover:border-[#6cc255] transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                {" Admin Panel"}
              </Link>
            )}
          </div>
          <div className={`relative grid ${CREDITS_ENABLED ? "grid-cols-3" : "grid-cols-2"} gap-2 sm:gap-3 mt-5`}>
            {CREDITS_ENABLED && (
              <button
                type="button"
                onClick={() => W("overview")}
                className="text-left rounded-2xl border border-slate-800 bg-slate-950/50 p-3 sm:p-4 hover:border-[#6cc255]/50 cursor-pointer"
              >
                <span className="block text-2xl sm:text-3xl font-extrabold text-[#6cc255] leading-none">
                  {fe ? "–" : credits}
                </span>
                <span className="block text-xs sm:text-sm text-slate-400 mt-1">Credits</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => W("overview")}
              className="text-left rounded-2xl border border-slate-800 bg-slate-950/50 p-3 sm:p-4 hover:border-[#6cc255]/50 cursor-pointer"
            >
              <span className="block text-2xl sm:text-3xl font-extrabold text-white leading-none">
                {fe ? "–" : y.length}
              </span>
              <span className="block text-xs sm:text-sm text-slate-400 mt-1">
                {y.length === 1 ? "Gallery" : "Galleries"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => W("security")}
              className="text-left rounded-2xl border border-slate-800 bg-slate-950/50 p-3 sm:p-4 hover:border-[#6cc255]/50 cursor-pointer"
            >
              <span
                className={`flex items-center gap-1 text-lg sm:text-2xl font-extrabold leading-none ${bt ? "text-[#6cc255]" : "text-amber-400"}`}
              >
                {bt ? (
                  <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <ShieldPlus className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
                {bt ? "On" : "Off"}
              </span>
              <span className="block text-xs sm:text-sm text-slate-400 mt-1">2-step login</span>
            </button>
          </div>
        </header>
        <div
          role="tablist"
          aria-label="Account sections"
          className="sticky top-14 sm:top-16 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 mb-5 bg-slate-950/90 backdrop-blur-md"
        >
          <div className="grid grid-cols-3 p-1 rounded-2xl border border-slate-800 bg-slate-900/60">
            {ye.map(({ key: e, label: t, icon: _Cn }) => (
              <button
                key={e}
                type="button"
                role="tab"
                aria-selected={U === e}
                onClick={() => W(e)}
                className={`flex items-center justify-center gap-2 min-h-11 rounded-xl text-sm font-bold transition-colors cursor-pointer ${U === e ? "bg-[#6cc255] text-slate-950" : "text-slate-400 hover:text-white"}`}
              >
                <_Cn className="w-4 h-4" /> {t}
              </button>
            ))}
          </div>
        </div>
        {w && (
          <div className="mb-5 p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-red-300 text-sm">
            {w}
          </div>
        )}
        {fe ? (
          <div className="space-y-4" role="status" aria-label="Loading your account">
            <div className="h-36 rounded-3xl bg-slate-800/50 animate-pulse" />
            <div className="h-56 rounded-3xl bg-slate-800/40 animate-pulse" />
          </div>
        ) : U === "overview" ? (
          <div className="space-y-5">
            {CREDITS_ENABLED && (
              <div className="p-5 sm:p-6 rounded-3xl border border-[#6cc255]/40 bg-[#6cc255]/10">
                <div className="flex items-center gap-4">
                  <span className="shrink-0 w-12 h-12 rounded-2xl bg-[#6cc255]/15 flex items-center justify-center">
                    <Coins className="w-6 h-6 text-[#6cc255]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-300">Download credits</p>
                    <p className="text-3xl font-extrabold text-[#6cc255] leading-tight">{credits}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mt-3">
                  {credits > 0 ? (
                    <>
                      Open any gallery photo and choose <span className="text-slate-200">Use 1 credit</span> — one
                      credit per full-resolution photo, yours permanently.
                    </>
                  ) : (
                    "Credits unlock full-resolution downloads from any gallery, one credit per photo."
                  )}
                </p>
                <div className={`grid ${PAYMENTS_ENABLED ? "grid-cols-2" : "grid-cols-1"} gap-2.5 mt-4`}>
                  <Link
                    to={`/purchases/${e?.id}`}
                    className="inline-flex items-center justify-center gap-2 min-h-12 px-3 bg-slate-900 border border-slate-700 text-slate-100 text-sm font-bold rounded-xl hover:border-[#6cc255] transition-colors"
                  >
                    <Receipt className="w-4 h-4" /> Purchases
                  </Link>
                  {PAYMENTS_ENABLED && (
                    <Link
                      to="/booking#downloads"
                      className="inline-flex items-center justify-center gap-2 min-h-12 px-3 bg-[#6cc255] text-slate-950 text-sm font-bold rounded-xl hover:bg-[#7ad362] transition-colors"
                    >
                      <Coins className="w-4 h-4" /> Buy credits
                    </Link>
                  )}
                </div>
              </div>
            )}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-3">My galleries</h2>
              {y.length === 0 ? (
                <div className="p-6 rounded-3xl border border-dashed border-slate-700 text-center">
                  <Images className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No galleries linked to your account yet.</p>
                  <p className="text-sm text-slate-500 mt-1">
                    When your photos are ready you'll get an email with a link — opening it adds the gallery
                    here.
                  </p>
                  <Link
                    to="/galleries"
                    className="mt-4 inline-flex items-center justify-center min-h-11 px-5 rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:border-[#6cc255]"
                  >
                    Browse public galleries
                  </Link>
                </div>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {y.map((e) => {
                    let t = e.banner_image_url || e.cover_preview_url || e.hero_photo_url;
                    return (
                      <li
                        key={e.id}
                        className="rounded-3xl border border-slate-800 bg-slate-900/40 overflow-hidden"
                      >
                        <Link to={`/galleries/${e.slug}`} className="group block">
                          <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                            {t ? (
                              <img
                                src={t}
                                alt=""
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Camera className="w-8 h-8 text-slate-700" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 to-transparent" />
                            <span className="absolute bottom-2.5 left-3 text-xs font-semibold text-white/85">
                              {e.photo_count ?? 0}
                              {" photos"}
                            </span>
                          </div>
                          <div className="px-4 pt-3">
                            <p className="text-base font-bold text-slate-100 group-hover:text-[#6cc255] transition-colors truncate">
                              {e.title}
                            </p>
                            <p className="text-sm text-slate-500">
                              {formatDate(e.session_date || e.created_at)}
                            </p>
                          </div>
                        </Link>
                        <div className="grid grid-cols-2 gap-2 p-3 pt-3">
                          <Link
                            to={`/galleries/${e.slug}/settings`}
                            className="inline-flex items-center justify-center gap-1.5 min-h-11 rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:border-[#6cc255] transition-colors"
                          >
                            <Share2 className="w-4 h-4" />
                            {" Sharing"}
                          </Link>
                          <button
                            type="button"
                            onClick={() => ut(e.slug)}
                            className="inline-flex items-center justify-center gap-1.5 min-h-11 rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:border-[#6cc255] transition-colors cursor-pointer"
                          >
                            {qe === e.slug ? (
                              <>
                                <Check className="w-4 h-4 text-[#6cc255]" />
                                {" Copied"}
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                {" Copy link"}
                              </>
                            )}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {u?.isAdmin && (
              <Link
                to="/admin"
                className="sm:hidden flex items-center justify-between min-h-14 px-5 rounded-2xl border border-slate-800 bg-slate-900/40 text-[#6cc255] text-base font-bold"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  {" Admin Panel"}
                </span>
                <ChevronRight className="w-5 h-5" />
              </Link>
            )}
          </div>
        ) : U === "profile" ? (
          <div className="space-y-5">
            <div className={O}>
              <h2 className="text-lg font-bold text-white mb-4">Username</h2>
              <form onSubmit={st} className="space-y-4">
                <div>
                  <label htmlFor="acct-username" className={k}>
                    Shown on your galleries as
                  </label>
                  <input
                    id="acct-username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={M}
                    onChange={(e) => Se(e.target.value)}
                    placeholder="How you'll be shown"
                    className={A}
                  />
                </div>
                <div>
                  <label htmlFor="acct-email" className={k}>
                    Email address
                  </label>
                  <input
                    id="acct-email"
                    type="email"
                    value={e?.email || ""}
                    disabled
                    className={`${A} opacity-60 cursor-not-allowed`}
                  />
                </div>
                {Ee && <p className="text-sm text-red-400">{Ee}</p>}
                <Cxe_ busy={Ce} saved={Te} label="Save username" />
              </form>
            </div>
            <div className={O}>
              <h2 className="text-lg font-bold text-white mb-4">Profile</h2>
              <form onSubmit={ct} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="acct-name" className={k}>
                      Display name
                    </label>
                    <input
                      id="acct-name"
                      type="text"
                      autoComplete="name"
                      value={Oe}
                      onChange={(e) => ke(e.target.value)}
                      className={A}
                    />
                  </div>
                  <div>
                    <label htmlFor="acct-phone" className={k}>
                      Phone
                    </label>
                    <input
                      id="acct-phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={Ae}
                      onChange={(e) => je(e.target.value)}
                      placeholder="Optional"
                      className={A}
                    />
                  </div>
                  <div>
                    <label htmlFor="acct-language" className={k}>
                      Language
                    </label>
                    <select id="acct-language" value={Me} onChange={(e) => Ne(e.target.value)} className={A}>
                      {_e.map((e) => (
                        <option key={e.code} value={e.code}>
                          {e.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="acct-timezone" className={k}>
                      Time zone
                    </label>
                    <select id="acct-timezone" value={Pe} onChange={(e) => Fe(e.target.value)} className={A}>
                      {ve.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2.5 pt-1">
                  <Cbe_
                    icon={Bell}
                    checked={Ie}
                    onChange={Le}
                    title="New photo emails"
                    detail="Email me when new photos are uploaded to my galleries"
                  />
                  <Cbe_
                    icon={Camera}
                    checked={Re}
                    onChange={ze}
                    title="Promos & offers"
                    detail="Seasonal booking offers, now and then"
                  />
                </div>
                <Cxe_ busy={Be} saved={He} label="Save changes" />
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className={O}>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Lock className="w-5 h-5 text-[#6cc255]" />
                {" Password"}
              </h2>
              <form onSubmit={lt} className="flex flex-col gap-3 pt-5 border-t border-slate-800">
                {l.length > 0 && (
                  <p className="text-2xs text-slate-400">
                    {"Signed in with "}
                    <span className="text-slate-200 capitalize">{l.join(", ")}</span>.
                    {!s && " Set a password below if you also want to sign in with your email address."}
                  </p>
                )}
                <p className="text-2xs text-slate-500">{PASSWORD_RULES}</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="password"
                    value={F}
                    onChange={(e) => Ue(e.target.value)}
                    placeholder={s ? "New password" : "Choose a password"}
                    className="flex-1 px-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
                  />
                  <button
                    type="submit"
                    disabled={We}
                    className="px-5 py-2.5 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-700 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Lock className="w-3.5 h-3.5" /> {We ? "Saving…" : s ? "Update Password" : "Set Password"}
                  </button>
                </div>
              </form>
              {Ke && <p className="text-xs text-slate-400 mt-2">{Ke}</p>}
            </div>
            <div className={O}>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                <ShieldCheck className="w-5 h-5 text-[#6cc255]" />
                {" Sign-in protection"}
              </h2>
              <p className="text-sm text-slate-400">
                Extra checks when you log in, and the ways you can sign in.
              </p>
              <div className="pt-5 mt-5 border-t border-slate-800">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6cc255]" />
                  {" Email verification"}
                </h3>
                <Cge_
                  enabled={!!u?.email_mfa_enabled}
                  email={e?.email}
                  onChange={(e) =>
                    m((t) => ({
                      ...t,
                      email_mfa_enabled: e,
                    }))
                  }
                />
              </div>
              <Che_ />
              <Cme_ />
              <div className="pt-5 mt-5 border-t border-slate-800 space-y-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-0">
                    <ShieldPlus className="w-3.5 h-3.5 text-[#6cc255]" />
                    {" Security"}
                  </h3>
                  {Z.length > 0 && (
                    <span className="text-3xs uppercase tracking-wider text-[#6cc255]">
                      {Z.length}
                      {" passkey"}
                      {Z.length === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                  <p className="text-xs text-slate-300 mb-2">Passkey / WebAuthn</p>
                  <p className="text-2xs text-slate-500">
                    Adds a second step at sign-in that you clear with your fingerprint, face, or device PIN —
                    one touch instead of typing a code from an app, and it cannot be phished, because the key
                    never leaves this device.
                  </p>
                  {Z.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {Z.map((e) => (
                        <li
                          key={e.id}
                          className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg bg-slate-900/60 border border-slate-800"
                        >
                          <span className="min-w-0">
                            <span className="block text-2xs font-semibold text-slate-200 truncate">
                              {e.friendly_name || "Passkey"}
                            </span>
                            <span className="block text-3xs text-slate-500">
                              {"Added "}
                              {formatDate(e.created_at)}
                              {e.status === "verified" ? "" : " · not finished"}
                            </span>
                          </span>
                          <button
                            type="button"
                            disabled={B}
                            onClick={() => vt(e)}
                            className="shrink-0 px-2.5 py-1 bg-slate-800 border border-slate-700 text-3xs font-bold text-slate-300 rounded-md hover:border-red-500 hover:text-red-400 disabled:opacity-60 cursor-pointer"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {nt ? (
                    <div className="mt-3 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={at}
                        onChange={(e) => ot(e.target.value)}
                        placeholder={
                          Z.length ? "Name this one (e.g. Work laptop)" : "Name this passkey (optional)"
                        }
                        className="flex-1 px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#6cc255]"
                      />
                      <button
                        type="button"
                        disabled={Y}
                        onClick={dt}
                        className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#6cc255] text-slate-950 text-xs font-bold hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
                      >
                        {Y ? (
                          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <KeyRound className="w-3.5 h-3.5" />
                        )}
                        {Y ? "Waiting for device…" : "Add passkey"}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800 text-2xs text-slate-500">
                      This browser or device has no authenticator available, so a passkey can't be added here.
                      Try again from a phone or laptop with a fingerprint reader, face unlock, or a screen
                      lock set.
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-3">
                    <ShieldPlus className="w-3.5 h-3.5 text-[#6cc255]" />
                    {" Two-Factor Authentication"}
                  </h3>
                  {et && <p className="text-xs text-red-400 mb-3">{et}</p>}
                  {Ze ? (
                    <p className="text-xs text-slate-500">Checking status…</p>
                  ) : G ? (
                    <div className="space-y-3 rounded-xl border border-[#6cc255]/30 bg-[#6cc255]/5 p-3 sm:p-4">
                      <p className="text-xs text-slate-300">
                        {"To "}
                        {G.label}, first confirm it's you with a current code from your authenticator app.
                      </p>
                      {X.some((e) => e.status === "verified") && (
                        <form onSubmit={pt} className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            autoFocus
                            maxLength={6}
                            value={q}
                            onChange={(e) => J(e.target.value.replace(/\D/g, ""))}
                            placeholder="6-digit code"
                            className="min-h-11 flex-1 sm:w-40 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm tracking-widest text-slate-100 focus:outline-none focus:border-[#6cc255]"
                          />
                          <button
                            type="submit"
                            disabled={B || q.length !== 6}
                            className="min-h-11 px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
                          >
                            {B ? "Checking…" : "Confirm"}
                          </button>
                        </form>
                      )}
                      {Z.some((e) => e.status === "verified") && (
                        <button
                          type="button"
                          disabled={B}
                          onClick={mt}
                          className="min-h-11 inline-flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-600 text-slate-100 text-xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-60 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          {" Confirm with a passkey instead"}
                        </button>
                      )}
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <p className="text-2xs text-slate-500">
                          Lost the phone with your authenticator? An admin can reset two-factor for your
                          account.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            K(null);
                            J("");
                            H("");
                          }}
                          className="min-h-11 px-3 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : L ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-400">
                        Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password),
                        then enter the 6-digit code it shows.
                      </p>
                      {L.qrCode && (
                        <img
                          src={L.qrCode}
                          alt="Two-factor QR code"
                          className="w-40 h-40 bg-[#fff] rounded-lg p-2"
                        />
                      )}
                      <p className="text-2xs text-slate-500 font-mono break-all">
                        {"Manual key: "}
                        {L.secret}
                      </p>
                      <form onSubmit={_t} className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={$e}
                          onChange={(e) => z(e.target.value)}
                          placeholder="6-digit code"
                          className="flex-1 sm:w-40 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm tracking-widest text-slate-100 focus:outline-none focus:border-[#6cc255]"
                        />
                        <button
                          type="submit"
                          disabled={B}
                          className="px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
                        >
                          {B ? "Verifying…" : "Verify & Enable"}
                        </button>
                        <button
                          type="button"
                          onClick={gt}
                          className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {Q && (
                        <p className="text-xs text-[#6cc255] flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          {" Two-factor authentication is on."}
                        </p>
                      )}
                      {X.length > 0 && (
                        <ul className="space-y-1.5">
                          {X.map((e) => (
                            <li
                              key={e.id}
                              className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800"
                            >
                              <span className="min-w-0">
                                <span className="block text-xs font-semibold text-slate-200 truncate">
                                  {e.friendly_name || "Authenticator app"}
                                </span>
                                <span
                                  className={`block text-3xs ${e.status === "verified" ? "text-slate-500" : "text-amber-400"}`}
                                >
                                  {"Added "}
                                  {formatDate(e.created_at)}
                                  {e.status === "verified" ? "" : " · setup never finished"}
                                </span>
                              </span>
                              <button
                                type="button"
                                disabled={B}
                                onClick={() => vt(e)}
                                className="shrink-0 min-h-11 pointer-fine:min-h-0 px-3 py-1.5 bg-red-900/40 text-red-300 text-xs font-bold rounded-lg hover:bg-red-900/60 disabled:opacity-60 cursor-pointer"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      {X.filter((e) => e.status === "verified").length > 1 && (
                        <p className="text-2xs text-slate-500">
                          Codes from any of these work at sign-in. Remove the ones you no longer have.
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={B}
                        onClick={ht}
                        className="min-h-11 pointer-fine:min-h-0 px-4 py-2 bg-slate-800 border border-slate-600 text-[#6cc255] text-xs font-bold rounded-lg hover:border-[#6cc255] disabled:opacity-60 cursor-pointer"
                      >
                        {B
                          ? "Starting…"
                          : Q
                            ? "Add another authenticator"
                            : "Enable Two-Factor Authentication"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export default AccountDashboard;
