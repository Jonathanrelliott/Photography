import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { PASSWORD_RULES, validatePassword } from "../lib/passwordPolicy.js";
import { useSEO } from "../lib/useSEO.js";
function d() {
  useSEO({
    title: "Reset Password",
    path: "/reset-password",
    noindex: true,
  });
  let { supabase: t } = useAuth(),
    r = useNavigate(),
    [i, d] = useState(false),
    [f, p] = useState(""),
    [m, h] = useState(false),
    [g, _] = useState(""),
    [v, y] = useState(false);
  return (
    useEffect(() => {
      let {
        data: { subscription: e },
      } = t.auth.onAuthStateChange((e) => {
        e === "PASSWORD_RECOVERY" && d(true);
      });
      return (
        t.auth.getSession().then(({ data: { session: e } }) => {
          e && d(true);
        }),
        () => e.unsubscribe()
      );
    }, [t]),
    (
      <section className="touch-page w-full min-h-screen px-4 py-24 text-slate-100 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />
        <div className="absolute w-96 h-96 bg-[#6cc255]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="relative w-full max-w-md p-6 sm:p-8 bg-slate-900/40 border border-slate-800/80 rounded-2xl shadow-xl backdrop-blur-md z-10">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center min-h-11 text-xl font-bold tracking-tight mb-1">
              <span className="text-white">Edit</span>
              <span className="text-[#6cc255]">Genlx</span>
            </Link>
            <h1 className="text-2xl font-extrabold text-white">Set a New Password</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {v ? "Your password has been updated." : "Choose a new password for your account."}
            </p>
          </div>
          {g && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs text-center font-medium">
              {g}
            </div>
          )}
          {v ? (
            <p className="text-center text-sm text-slate-400">Redirecting you home…</p>
          ) : i ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                let n = validatePassword(f);
                if (n) {
                  _(n);
                  return;
                }
                h(true);
                _("");
                try {
                  let { error: e } = await t.auth.updateUser({
                    password: f,
                  });
                  if (e) throw e;
                  y(true);
                  setTimeout(() => r("/"), 2e3);
                } catch (e) {
                  _(e.message || "Could not update password");
                } finally {
                  h(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="••••••••"
                  value={f}
                  onChange={(e) => p(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#6cc255] transition-colors"
                />
                <p className="mt-1.5 text-2xs text-slate-500">{PASSWORD_RULES}</p>
              </div>
              <button
                type="submit"
                disabled={m}
                className="w-full py-3 mt-2 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all cursor-pointer disabled:opacity-50"
              >
                {m ? "Updating..." : "Update Password"}
              </button>
            </form>
          ) : (
            <p className="text-center text-xs text-slate-500">
              Open this page from the reset link in your email to continue.
            </p>
          )}
        </div>
      </section>
    )
  );
}
export default d;
