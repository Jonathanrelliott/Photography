import { useState } from "react";
import { Link } from "react-router-dom";
import { TotpVerification } from "../components/TotpVerification.jsx";
import { useSEO } from "../lib/useSEO.js";
function u() {
  let t = {
    title: "TOTP sandbox",
    noindex: true,
  };
  useSEO(t);
  let [r, i] = useState(0),
    u = [];
  let [m, h] = useState(u),
    g = (e) => h((t) => [`${new Date().toLocaleTimeString()} · ${e}`, ...t].slice(0, 8));
  let _ = g;
  let b = (e) => _(`onSuccess("${e}")`),
    x = () => _('onCancel — "Back to login options"');
  let w = m.length === 0 && <p className="text-2xs text-slate-600">Nothing yet.</p>;
  let T = m.map(d);
  return (
    <section className="w-full min-h-screen px-4 py-24 text-slate-100">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-8">
          <div>
            <h1 className="text-lg font-bold text-white">TOTP verification sandbox</h1>
            <p className="text-xs text-slate-500 mt-1">
              Type any six digits to run the accepted path, or use Test Success / Test Failure below the card.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                i(p);
                _("remounted");
              }}
              className="px-3 py-2 rounded-lg border border-slate-700 text-2xs font-bold text-slate-300 hover:border-[#6cc255] hover:text-[#6cc255] cursor-pointer"
            >
              Remount
            </button>
            <Link to="/login" className="text-2xs text-slate-500 hover:text-[#6cc255]">
              ← Sign-in page
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-8 items-start">
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/20">
            <TotpVerification key={r} sandbox onSubmit={f} onSuccess={b} onCancel={x} />
          </div>
          <div>
            <p className="text-3xs uppercase tracking-wider text-slate-600 mb-2">Callback log</p>
            <div className="space-y-1.5">
              {w}
              {T}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
function d(e) {
  return (
    <p key={e} className="text-2xs text-slate-400 font-mono">
      {e}
    </p>
  );
}
async function f() {
  return true;
}
function p(e) {
  return e + 1;
}
export default u;
