import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronRight,
  LogIn,
  LogOut,
  Receipt,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { UserMenu } from "./UserMenu.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { loginPath } from "../lib/authRedirect.js";
import { initialOf } from "../lib/displayName.js";
import { CREDITS_ENABLED } from "../lib/features.js";
const NAV_LINKS = [
  {
    to: "/about",
    label: "About",
  },
  {
    to: "/galleries",
    label: "Gallery",
  },
  {
    to: "/faq",
    label: "FAQ",
  },
];
function RollLink(e) {
  let { children: n } = e;
  return (
    <span className="roll-link">
      <span className="sr-only">{n}</span>
      {[...n].map(renderRollChar)}
    </span>
  );
}
function renderRollChar(e, t) {
  return (
    <span
      key={t}
      className="roll-char"
      style={{
        "--i": t,
      }}
      aria-hidden="true"
    >
      <span>
        <span>{e === " " ? "\xA0" : e}</span>
        <span>{e === " " ? "\xA0" : e}</span>
      </span>
    </span>
  );
}
function MenuToggle(e) {
  let { open: n, onClick: r } = e,
    i = {
      duration: 0.3,
      ease: [0.65, 0, 0.35, 1],
    };
  let a = i,
    o = n ? "Close menu" : "Open menu",
    s = `relative flex items-center justify-center w-12 h-12 -mr-2 rounded-full transition-colors touch-manipulation [-webkit-tap-highlight-color:transparent] ${n ? "text-ink bg-accent" : "text-cream active:bg-cream/10"}`;
  let l = +!n,
    u = n ? 0.2 : 1;
  return (
    <button
      type="button"
      onClick={r}
      aria-label={o}
      aria-expanded={n}
      aria-controls="mobile-menu"
      className={s}
    >
      <motion.span
        className="absolute left-1/2 top-1/2 h-0.5 w-6 -ml-3 rounded-full bg-current"
        animate={
          n
            ? {
                y: 0,
                rotate: 45,
              }
            : {
                y: -7,
                rotate: 0,
              }
        }
        transition={a}
      />
      <motion.span
        className="absolute left-1/2 top-1/2 h-0.5 w-6 -ml-3 rounded-full bg-current"
        animate={{
          opacity: l,
          scaleX: u,
        }}
        transition={a}
      />
      <motion.span
        className="absolute left-1/2 top-1/2 h-0.5 w-6 -ml-3 rounded-full bg-current"
        animate={
          n
            ? {
                y: 0,
                rotate: -45,
              }
            : {
                y: 7,
                rotate: 0,
              }
        }
        transition={a}
      />
    </button>
  );
}
const menuStagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.08,
    },
  },
};
const menuItem = {
  hidden: {
    opacity: 0,
    y: -24,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 22,
    },
  },
};
function MobileMenu(e) {
  let { onClose: n, returnTo: r } = e,
    { user: i, profile: a, displayName: o, signOut: s } = useAuth(),
    c = useReducedMotion(),
    [l, d] = useState(false),
    f = {
      opacity: 0,
    },
    p = {
      opacity: 1,
    };
  let m = {
    opacity: 0,
    transition: {
      duration: 0.2,
    },
  };
  let h = c ? 0 : 0.25,
    g = {
      duration: h,
    };
  let _ = !c && "hidden",
    v = NAV_LINKS.map((e, t) => {
      let { to: r, label: i } = e;
      return (
        <motion.li key={r} variants={menuItem}>
          <Link
            to={r}
            onClick={n}
            className="group flex items-center justify-between min-h-14 border-b border-cream/10 text-cream active:text-accent transition-colors touch-manipulation"
          >
            <span className="flex items-baseline gap-4">
              <span className="font-varsity text-sm text-accent tabular-nums">0{t + 1}</span>
              <span className="font-campus text-4xl leading-none py-3">{i}</span>
            </span>
            <ArrowUpRight className="w-6 h-6 text-cream/40 group-active:text-accent" />
          </Link>
        </motion.li>
      );
    });
  return (
    <motion.div
      id="mobile-menu"
      className="lg:hidden fixed inset-0 z-40 bg-ink/97 backdrop-blur-xl overflow-y-auto overscroll-contain"
      initial={f}
      animate={p}
      exit={m}
      transition={g}
    >
      <motion.nav
        aria-label="Mobile"
        variants={menuStagger}
        initial={_}
        animate="show"
        className="min-h-full flex flex-col px-6 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))]"
      >
        <ul className="list-none p-0">{v}</ul>
        <motion.div variants={menuItem} className="mt-8">
          <Link
            to="/booking"
            onClick={n}
            className="flex items-center justify-center gap-2 min-h-14 w-full rounded-full bg-accent text-ink text-lg font-bold uppercase tracking-[0.14em] shadow-[0_0_30px_rgba(108,194,85,0.4)] active:scale-[0.98] transition-transform touch-manipulation"
          >
            {"Book a Session "}
            <ArrowUpRight className="w-5 h-5" />
          </Link>
        </motion.div>
        <motion.div variants={menuItem} className="mt-auto pt-10">
          {i ? (
            <div className="rounded-3xl border border-cream/10 bg-slate-900/60 p-3">
              <Link
                to="/account"
                onClick={n}
                className="flex items-center gap-4 p-2 mb-3 rounded-2xl active:bg-cream/5 touch-manipulation"
              >
                <span className="w-14 h-14 rounded-full bg-accent text-ink text-xl font-black flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(108,194,85,0.35)]">
                  {initialOf(o)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold text-cream truncate">{o}</span>
                  <span className="block text-sm text-cream/55 truncate">{i.email}</span>
                </span>
                <ChevronRight className="w-6 h-6 text-cream/40 shrink-0" />
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/account"
                  onClick={n}
                  className="flex flex-col items-start justify-between gap-3 min-h-24 p-4 rounded-2xl border border-cream/10 bg-cream/5 text-left text-base font-semibold text-cream active:bg-cream/10 transition-colors touch-manipulation"
                >
                  <User className="w-6 h-6 text-accent" />
                  <span>Account</span>
                </Link>
                <Link
                  to={`/purchases/${i.id}`}
                  onClick={n}
                  className="flex flex-col items-start justify-between gap-3 min-h-24 p-4 rounded-2xl border border-cream/10 bg-cream/5 text-left text-base font-semibold text-cream active:bg-cream/10 transition-colors touch-manipulation"
                >
                  <Receipt className="w-6 h-6 text-accent" />
                  <span>
                    Purchases
                    {CREDITS_ENABLED && typeof a?.download_credits === "number" && (
                      <span className="block text-sm font-normal text-cream/55">
                        {a.download_credits} credit{a.download_credits === 1 ? "" : "s"}
                      </span>
                    )}
                  </span>
                </Link>
                {a?.isAdmin && (
                  <Link
                    to="/admin"
                    onClick={n}
                    className="flex flex-col items-start justify-between gap-3 min-h-24 p-4 rounded-2xl border border-cream/10 bg-cream/5 text-left text-base font-semibold text-cream active:bg-cream/10 transition-colors touch-manipulation"
                  >
                    <ShieldCheck className="w-6 h-6 text-accent" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (l) {
                      n();
                      s();
                      return;
                    }
                    d(true);
                  }}
                  className="flex flex-col items-start justify-between gap-3 min-h-24 p-4 rounded-2xl border border-cream/10 bg-cream/5 text-left text-base font-semibold text-cream active:bg-cream/10 transition-colors touch-manipulation text-red-300 border-red-500/20 bg-red-500/5"
                >
                  <LogOut className="w-6 h-6 text-red-400" />
                  <span>{l ? "Tap again" : "Sign out"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Link
                to={loginPath(r)}
                onClick={n}
                className="flex items-center justify-center gap-2 min-h-14 rounded-2xl border border-cream/25 text-cream text-base font-bold active:border-accent active:text-accent transition-colors touch-manipulation"
              >
                <LogIn className="w-5 h-5" />
                {" Log in"}
              </Link>
              <Link
                to={loginPath(r, {
                  signup: true,
                })}
                onClick={n}
                className="flex items-center justify-center gap-2 min-h-14 rounded-2xl bg-cream text-ink text-base font-bold active:opacity-90 transition-opacity touch-manipulation"
              >
                <UserPlus className="w-5 h-5" />
                {" Sign up"}
              </Link>
            </div>
          )}
        </motion.div>
      </motion.nav>
    </motion.div>
  );
}
export function Navbar() {
  let { pathname: t } = useLocation(),
    [n, i] = useState(null),
    a = n === t,
    o = () => i(null);
  let s = o,
    c = () => {
      if (!a) return;
      let e = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      let t = (e) => {
        e.key === "Escape" && i(null);
      };
      return (
        window.addEventListener("keydown", t),
        () => {
          document.documentElement.style.overflow = e;
          window.removeEventListener("keydown", t);
        }
      );
    },
    l = [a];
  useEffect(c, l);
  let d = `fixed top-0 w-full z-50 transition-colors duration-300 backdrop-blur-md border-b ${a ? "bg-ink border-transparent" : "bg-ink/75 border-cream/10"}`;
  let m = NAV_LINKS.map(renderMobileLink);
  let g = () => i(a ? null : t);
  let y = a && <MobileMenu onClose={s} returnTo={t} />;
  return (
    <>
      <nav className={d}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link
              to="/"
              onClick={s}
              className="flex items-center min-h-11 space-x-2.5 group cursor-pointer touch-manipulation"
            >
              <img
                src="/logo.png"
                alt="EditGenlx Logo"
                width="36"
                height="36"
                className="h-8 w-8 sm:h-9 sm:w-9 object-contain transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-6"
              />
              <div className="font-varsity text-lg tracking-wide">
                <span className="text-cream">Edit</span>
                <span className="text-accent">Genlx</span>
              </div>
            </Link>
            <div className="hidden lg:flex items-center space-x-8">
              {m}
              <Link
                to="/booking"
                className="px-4 py-1.5 bg-accent text-ink text-sm font-semibold uppercase tracking-[0.12em] rounded-full shadow-[0_0_18px_rgba(108,194,85,0.35)] hover:shadow-[0_0_28px_rgba(108,194,85,0.6)] hover:bg-[#7ad362] transition-[background-color,box-shadow] [--roll-color:var(--color-ink)]"
              >
                <RollLink>Booking</RollLink>
              </Link>
              <UserMenu />
            </div>
            <div className="lg:hidden">
              <MenuToggle open={a} onClick={g} />
            </div>
          </div>
        </div>
      </nav>
      <AnimatePresence>{y}</AnimatePresence>
    </>
  );
}
function renderMobileLink(e) {
  let { to: t, label: n } = e;
  return (
    <Link key={t} to={t} className="text-cream/80 text-sm font-medium uppercase tracking-[0.12em]">
      <RollLink>{n}</RollLink>
    </Link>
  );
}
