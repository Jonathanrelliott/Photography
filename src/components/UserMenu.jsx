import { ChevronDown, Images, LogIn, LogOut, Receipt, ShieldCheck, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { loginPath } from "../lib/authRedirect.js";
import { initialOf } from "../lib/displayName.js";
import { CREDITS_ENABLED } from "../lib/features.js";
export function UserMenu(e) {
  let { align: n, showAdminLink: i } = e,
    a = n === undefined ? "right" : n,
    o = i !== undefined && i,
    { user: s, profile: c, displayName: l, signOut: d } = useAuth(),
    { pathname: f, search: p } = useLocation(),
    [m, h] = useState(false),
    [g, _] = useState(false),
    v = useRef(null);
  // Close the menu when clicking anywhere else.
  useEffect(() => {
    if (!m) return;
    let e = (e) => {
      v.current && !v.current.contains(e.target) && h(false);
    };
    document.addEventListener("mousedown", e);
    return () => document.removeEventListener("mousedown", e);
  }, [m]);
  if (!s) {
    let e = () => h(Zd);
    let r = `w-3.5 h-3.5 text-slate-400 transition-transform ${m ? "rotate-180" : ""}`;
    let s = m && (
      <div
        role="menu"
        className={`absolute top-full mt-2 ${a === "right" ? "right-0" : "left-0"} w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 z-50`}
      >
        <p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-800">Guest</p>
        <Link
          to="/galleries"
          onClick={() => h(false)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-[#6cc255] transition-colors"
        >
          <Images className="w-3.5 h-3.5" />
          {" Browse Galleries"}
        </Link>
        <Link
          to={loginPath(f + p)}
          onClick={() => h(false)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-[#6cc255] hover:bg-slate-800 transition-colors"
        >
          <LogIn className="w-3.5 h-3.5" />
          {" Sign In / Sign Up"}
        </Link>
      </div>
    );
    return (
      <div className="relative" ref={v}>
        <button
          type="button"
          onClick={e}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-slate-800 hover:border-[#6cc255]/60 transition-colors cursor-pointer"
          aria-haspopup="menu"
          aria-expanded={m}
          aria-label="Account menu"
        >
          <span className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5" />
          </span>
          <ChevronDown className={r} />
        </button>
        {s}
      </div>
    );
  }
  let x = () => h(Xd);
  let S = initialOf(l);
  let w = `w-3.5 h-3.5 text-slate-400 transition-transform ${m ? "rotate-180" : ""}`;
  let D = m && (
    <div
      role="menu"
      className={`absolute top-full mt-2 ${a === "right" ? "right-0" : "left-0"} w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 z-50`}
    >
      <p className="px-3 py-2 border-b border-slate-800">
        <span className="block text-sm font-semibold text-slate-200 truncate">{l}</span>
        <span className="block text-3xs text-slate-500 truncate">{s.email}</span>
      </p>
      <Link
        to="/account"
        onClick={() => h(false)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-[#6cc255] transition-colors"
      >
        <User className="w-3.5 h-3.5" />
        {" Account"}
      </Link>
      <Link
        to={`/purchases/${s.id}`}
        onClick={() => h(false)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-[#6cc255] transition-colors"
      >
        <Receipt className="w-3.5 h-3.5" /> {CREDITS_ENABLED ? "Purchases & Credits" : "Purchases"}
      </Link>
      {(c?.isAdmin || o) && (
        <Link
          to="/admin"
          onClick={() => h(false)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-[#6cc255] transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {" Admin Panel"}
        </Link>
      )}
      <button
        type="button"
        onClick={() => {
          if (g) {
            h(false);
            _(false);
            d();
            return;
          }
          _(true);
        }}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" /> {g ? "Confirm sign out" : "Sign out"}
      </button>
    </div>
  );
  return (
    <div className="relative" ref={v}>
      <button
        type="button"
        onClick={x}
        className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-slate-800 hover:border-[#6cc255]/60 transition-colors cursor-pointer"
        aria-haspopup="menu"
        aria-expanded={m}
        aria-label="Account menu"
      >
        <span className="w-7 h-7 rounded-full bg-[#6cc255] text-slate-950 text-xs font-bold flex items-center justify-center shrink-0">
          {S}
        </span>
        <ChevronDown className={w} />
      </button>
      {D}
    </div>
  );
}
function Xd(e) {
  return !e;
}
function Zd(e) {
  return !e;
}
