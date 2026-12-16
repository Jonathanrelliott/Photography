import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
const SECTION_LINKS = [
  {
    id: "featured-gallery",
    label: "Featured Archive",
  },
  {
    id: "event-coverage",
    label: "Event Coverage",
  },
  {
    id: "school-sports",
    label: "Youth & High School",
  },
  {
    id: "pricing",
    label: "Pricing",
  },
  {
    id: "how-it-works",
    label: "How It Works",
  },
  {
    id: "details",
    label: "Details",
  },
];
export function SectionNav() {
  let t = useReducedMotion(),
    [n, r] = useState(null),
    [i, a] = useState(false),
    o = useRef(null),
    s = () => {
      let e = SECTION_LINKS.map(kf).filter(Boolean);
      if (!e.length) return;
      let t = new IntersectionObserver(
        (e) => {
          let t = e.find(Of);
          t && r(t.target.id);
        },
        {
          rootMargin: "-35% 0px -60% 0px",
        },
      );
      return (e.forEach((e) => t.observe(e)), () => t.disconnect());
    },
    c = [];
  useEffect(s, c);
  let l = () => {
      if (!i) return;
      let e = (e) => {
          o.current?.contains(e.target) || a(false);
        },
        t = (e) => {
          e.key === "Escape" && a(false);
        };
      return (
        document.addEventListener("pointerdown", e),
        window.addEventListener("keydown", t),
        () => {
          document.removeEventListener("pointerdown", e);
          window.removeEventListener("keydown", t);
        }
      );
    },
    u = [i];
  useEffect(l, u);
  let d = (e, n) => {
    let i = document.getElementById(n);
    i &&
      (e.preventDefault(),
      a(false),
      i.scrollIntoView({
        behavior: t ? "auto" : "smooth",
        block: "start",
      }),
      r(n));
  };
  let f = d,
    p = (e) => e.id === n;
  let m = SECTION_LINKS.findIndex(p),
    h = SECTION_LINKS[m],
    g = SECTION_LINKS.map((e) => {
      let { id: t, label: r } = e,
        i = n === t;
      return (
        <li key={t} className="relative">
          {i && (
            <motion.span
              layoutId="service-nav-pill"
              className="absolute inset-0 rounded-full bg-accent"
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 32,
              }}
            />
          )}
          <a
            href={`#${t}`}
            onClick={(e) => f(e, t)}
            aria-current={i ? "location" : undefined}
            className={`relative flex items-center min-h-11 pointer-fine:min-h-0 px-3.5 py-1.5 rounded-full text-[0.8rem] uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${i ? "text-ink font-semibold" : "text-cream/70 hover:text-accent"}`}
          >
            {r}
          </a>
        </li>
      );
    });
  let v = () => a(Df);
  let y = m >= 0 ? String(m + 1).padStart(2, "0") : "—";
  let S = h ? h.label : "A section of this page";
  let T = `w-5 h-5 shrink-0 text-cream/70 transition-transform duration-300 ${i ? "rotate-180" : ""}`;
  let O = i && (
    <motion.ul
      id="section-picker"
      initial={
        !t && {
          opacity: 0,
          y: -8,
        }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={
        t
          ? {
              opacity: 0,
            }
          : {
              opacity: 0,
              y: -8,
            }
      }
      transition={{
        duration: 0.18,
      }}
      className="absolute left-4 right-4 sm:left-6 sm:right-6 max-w-3xl mx-auto top-full mt-1 p-2 list-none rounded-2xl border border-cream/15 bg-ink/97 backdrop-blur-xl shadow-2xl max-h-[70svh] overflow-y-auto overscroll-contain"
    >
      {SECTION_LINKS.map((e, t) => {
        let { id: r, label: i } = e,
          a = n === r;
        return (
          <li key={r}>
            <a
              href={`#${r}`}
              onClick={(e) => f(e, r)}
              aria-current={a ? "location" : undefined}
              className={`flex items-center gap-4 min-h-13 px-3 rounded-xl text-base transition-colors touch-manipulation ${a ? "bg-accent text-ink font-semibold" : "text-cream active:bg-cream/10"}`}
            >
              <span className={`font-varsity text-sm tabular-nums ${a ? "text-ink/70" : "text-accent"}`}>
                {String(t + 1).padStart(2, "0")}
              </span>
              {i}
            </a>
          </li>
        );
      })}
    </motion.ul>
  );
  return (
    <nav
      ref={o}
      aria-label="On this page"
      className="sticky top-14 sm:top-16 z-40 w-full border-y border-cream/10 bg-ink/85 backdrop-blur-md"
    >
      <ul className="hidden lg:flex max-w-7xl mx-auto justify-center gap-1 px-8 py-2 list-none">{g}</ul>
      <div className="lg:hidden max-w-3xl mx-auto px-4 sm:px-6 py-2">
        <button
          type="button"
          onClick={v}
          aria-expanded={i}
          aria-controls="section-picker"
          className="w-full flex items-center justify-between gap-3 min-h-12 px-4 rounded-2xl border border-cream/15 bg-cream/5 text-left active:bg-cream/10 transition-colors touch-manipulation cursor-pointer"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 font-varsity text-sm text-accent tabular-nums">{y}</span>
            <span className="min-w-0">
              <span className="block text-3xs uppercase tracking-[0.2em] text-cream/50 leading-none mb-1">
                Jump to
              </span>
              <span className="block text-base font-semibold text-cream truncate leading-tight">{S}</span>
            </span>
          </span>
          <ChevronDown className={T} />
        </button>
        <AnimatePresence>{O}</AnimatePresence>
      </div>
    </nav>
  );
}
function Df(e) {
  return !e;
}
function Of(e) {
  return e.isIntersecting;
}
function kf(e) {
  let { id: t } = e;
  return document.getElementById(t);
}
