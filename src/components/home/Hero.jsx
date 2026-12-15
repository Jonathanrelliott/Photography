import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { MagneticLink } from "../MagneticLink.jsx";
import { STARTING_PRICE } from "../../lib/localSeo.js";
const HEADLINE_PARTS = [
  {
    text: "Every play. Every sprint.",
  },
  {
    br: true,
  },
  {
    text: "Where ",
  },
  {
    text: "memories",
    hl: true,
  },
  {
    text: " ",
  },
  {
    text: "ignite",
    hl: true,
  },
  {
    text: ".",
  },
].reduce((e, t) => {
  let n = e[e.length - 1],
    r = n ? n.start + (n.text?.length ?? 0) : 0;
  return [
    ...e,
    {
      ...t,
      start: r,
    },
  ];
}, []);
const HEADLINE_TEXT = HEADLINE_PARTS.map((e) => (e.br ? " " : e.text)).join("");
const HEADLINE_LENGTH = HEADLINE_PARTS.reduce((e, t) => e + (t.text?.length ?? 0), 0);
function TypeCaret() {
  return (
    <span className="relative inline-block w-0 align-baseline" aria-hidden="true">
      <span className="type-caret absolute left-[0.04em] -top-[0.8em] block w-[0.07em] h-[0.95em] bg-accent" />
    </span>
  );
}
function TypedHeadline({ startDelay: e = 700, speed: t = 55, className: n = "" }) {
  let r = useReducedMotion(),
    [i, a] = useState(0),
    o = r ? HEADLINE_LENGTH : i;
  return (
    useEffect(() => {
      if (r) return;
      let n = 0,
        i = setTimeout(function e() {
          n += 1;
          a(n);
          n < HEADLINE_LENGTH && (i = setTimeout(e, n === HEADLINE_PARTS[0].text.length ? t * 7 : t));
        }, e);
      return () => clearTimeout(i);
    }, [r, e, t]),
    (
      <p className={n}>
        <span className="sr-only">{HEADLINE_TEXT}</span>
        <span aria-hidden="true">
          {HEADLINE_PARTS.map((e, t) => {
            if (e.br) return <br key={t} />;
            let { start: n } = e,
              i = o >= n + e.text.length,
              a = [...e.text].map((e, t) => {
                let r = n + t;
                return (
                  <span key={t} className={r < o ? "" : "opacity-0"}>
                    {e}
                    {r === o - 1 && o < HEADLINE_LENGTH && <TypeCaret />}
                  </span>
                );
              });
            return e.hl ? (
              <span key={t} className="relative inline-block whitespace-nowrap">
                <motion.span
                  className="absolute -inset-x-[0.08em] top-[0.12em] bottom-[0.02em] bg-accent rounded-[0.08em] origin-left"
                  initial={false}
                  animate={{
                    scaleX: +!!i,
                  }}
                  transition={{
                    duration: r ? 0 : 0.45,
                    ease: [0.65, 0, 0.35, 1],
                  }}
                />
                <span className={`relative transition-colors duration-300 delay-150 ${i ? "text-ink" : ""}`}>
                  {a}
                </span>
              </span>
            ) : (
              <span key={t}>{a}</span>
            );
          })}
          {o >= HEADLINE_LENGTH && <TypeCaret />}
        </span>
      </p>
    )
  );
}
export const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.15,
    },
  },
};
export const dropInItem = {
  hidden: {
    opacity: 0,
    y: -70,
    rotate: -3,
  },
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: {
      type: "spring",
      stiffness: 110,
      damping: 14,
      mass: 0.9,
    },
  },
};
export const revealOnView = {
  initial: "hidden",
  whileInView: "show",
  viewport: {
    once: true,
    amount: 0.2,
  },
};
const HERO_PHOTOS = [
  {
    base: "/_PIC2656_compressed",
    alt: "Youth softball action photo near West Bend, WI",
    depth: 1,
    tilt: -8,
    pos: "left-[5%] top-[calc(4.5rem+3svh)] w-[31vw] sm:left-[2%] sm:top-[16%] sm:w-[24vw] lg:w-[21vw]",
  },
  {
    base: "/_PIC2655_compressed",
    alt: "Youth baseball pitching action photo near West Bend, WI",
    depth: 0.55,
    tilt: 0,
    pos: "z-10 sm:z-auto left-1/2 -translate-x-1/2 top-[calc(3.75rem+2svh)] w-[37vw] sm:top-[9%] sm:w-[22vw] lg:w-[18vw]",
    dim: true,
  },
  {
    base: "/_PIC0282_compressed",
    alt: "Lacrosse sunset action photo near West Bend, WI",
    depth: 1.35,
    tilt: 8,
    pos: "right-[5%] top-[calc(4.5rem+3svh)] w-[31vw] sm:right-[3%] sm:top-[30%] sm:w-[25vw] lg:w-[22vw]",
  },
];
function HeroPhoto(e) {
  let { photo: n, mx: r, my: i, scrollY: a, still: o } = e,
    { base: s, alt: c, depth: l, tilt: u, pos: d, dim: f } = n,
    p = (e) => (o ? 0 : e * 38 * l);
  let m = useTransform(r, p),
    h = (e) => (o ? 0 : e * 28 * l);
  let g = useTransform(i, h),
    _ = (e) => (o ? 0 : e * -0.22 * l);
  let v = useTransform(a, _),
    y = () => g.get() + v.get();
  let b = useTransform(y),
    x = (e) => (o ? u : u + e * 3 * l);
  let S = useTransform(r, x),
    C = `absolute ${d}`,
    w = {
      x: m,
      y: b,
      rotate: S,
    };
  let T = `${s}.webp`;
  let D = `${s}.jpg`,
    O = `w-full aspect-[3/4] object-cover rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-cream/10 ${f ? "sm:opacity-60" : ""}`;
  return (
    <motion.div variants={dropInItem} className={C}>
      <motion.div style={w} className="will-change-transform">
        <picture>
          <source srcSet={T} type="image/webp" />
          <img
            src={D}
            alt={c}
            width="675"
            height="900"
            fetchPriority="high"
            draggable="false"
            className={O}
          />
        </picture>
      </motion.div>
    </motion.div>
  );
}
export function Hero() {
  let t = useReducedMotion(),
    n = useMotionValue(0),
    r = useMotionValue(0),
    i = {
      stiffness: 60,
      damping: 18,
      mass: 0.6,
    };
  let a = useSpring(n, i),
    o = {
      stiffness: 60,
      damping: 18,
      mass: 0.6,
    };
  let s = useSpring(r, o),
    { scrollY: c } = useScroll(),
    l = (e) => (t ? 0 : e * 0.18);
  let u = useTransform(c, l),
    d = [0, 500];
  let f = t ? 1 : 0.2,
    p = [1, f];
  let m = useTransform(c, d, p),
    h = () => {
      let e = (e) => {
        n.set((e.clientX / window.innerWidth) * 2 - 1);
        r.set((e.clientY / window.innerHeight) * 2 - 1);
      };
      return (window.addEventListener("mousemove", e), () => window.removeEventListener("mousemove", e));
    },
    g = [n, r];
  useEffect(h, g);
  let _ = scrollToPricing,
    v = HERO_PHOTOS.map((e) => <HeroPhoto key={e.base} photo={e} mx={a} my={s} scrollY={c} still={t} />);
  let S = {
    y: u,
    opacity: m,
  };
  let w = t ? 0 : 900;
  let A = t
    ? undefined
    : {
        scaleY: [0, 1, 0],
        y: [0, 0, 20],
      };
  let ee = {
    duration: 2.2,
    repeat: 1 / 0,
    ease: "easeInOut",
  };
  return (
    <motion.section
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="relative min-h-[100svh] w-full flex items-end sm:items-center justify-center overflow-hidden pt-[calc(4rem+54vw)] pb-14 sm:pt-24 sm:pb-16"
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.95)_0%,rgba(0,0,0,0.75)_28%,rgba(0,0,0,0.1)_48%,transparent_70%)] sm:[mask-image:linear-gradient(to_bottom,black_calc(100%_-_10rem),transparent)]">
        {v}
      </div>
      <div className="hidden sm:block absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_55%_50%_at_50%_52%,rgba(10,14,31,0.92)_0%,rgba(10,14,31,0.65)_55%,rgba(10,14,31,0.2)_100%)] [mask-image:linear-gradient(to_bottom,black_calc(100%_-_10rem),transparent)]" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[60rem] h-[30rem] rounded-full bg-accent/10 blur-3xl pointer-events-none" />
      <motion.div
        style={S}
        className="relative z-10 flex flex-col items-center max-w-5xl mx-auto px-4 w-full text-center"
      >
        <h1 className="sr-only">Sports & Event Photography in West Bend, WI</h1>
        <motion.div variants={dropInItem}>
          <TypedHeadline
            startDelay={w}
            className="font-campus font-black text-cream leading-[1.02] tracking-tight text-[2.6rem] sm:text-6xl md:text-7xl lg:text-8xl [@media(max-height:560px)]:text-5xl"
          />
        </motion.div>
        <motion.p variants={dropInItem} className="mt-6 sm:mt-8 max-w-xl text-cream/75">
          Serving clients within 50 miles. Packages from ${STARTING_PRICE}, galleries delivered in 3-5 days.
        </motion.p>
        <motion.div
          variants={dropInItem}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
        >
          <MagneticLink
            onClick={_}
            className="px-8 py-4 rounded-full bg-accent text-ink font-bold uppercase tracking-[0.14em] text-sm shadow-[0_0_30px_rgba(108,194,85,0.45)] hover:shadow-[0_0_45px_rgba(108,194,85,0.75)] transition-shadow"
          >
            {"Book Now "}
            <ArrowDown className="w-4 h-4" />
          </MagneticLink>
          <MagneticLink
            to="/galleries"
            className="px-8 py-4 rounded-full border border-cream/30 bg-ink/50 backdrop-blur text-cream font-bold uppercase tracking-[0.14em] text-sm hover:border-accent hover:text-accent transition-colors"
          >
            {"View Archive "}
            <ArrowUpRight className="w-4 h-4" />
          </MagneticLink>
        </motion.div>
      </motion.div>
      <motion.div
        variants={dropInItem}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex [@media(max-height:560px)]:hidden flex-col items-center gap-2 text-3xs uppercase tracking-[0.3em] text-cream/50"
        aria-hidden="true"
      >
        Scroll
        <motion.span
          className="block w-px h-10 bg-linear-to-b from-accent to-transparent origin-top"
          animate={A}
          transition={ee}
        />
      </motion.div>
    </motion.section>
  );
}
function scrollToPricing() {
  document.getElementById("pricing")?.scrollIntoView({
    behavior: "smooth",
  });
}
