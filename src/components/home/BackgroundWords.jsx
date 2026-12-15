import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
const BACKGROUND_ROWS = [
  {
    text: "GAME DAY · WEST BEND · ",
    top: "4%",
    dir: -1,
  },
  {
    text: "EVERY PLAY · EVERY SPRINT · ",
    top: "24%",
    dir: 1,
  },
  {
    text: "EDITGENLX · SPORTS PHOTOGRAPHY · ",
    top: "46%",
    dir: -1,
  },
  {
    text: "WHERE MEMORIES IGNITE · ",
    top: "68%",
    dir: 1,
  },
  {
    text: "FULL GAME · FULL ROSTER · ",
    top: "88%",
    dir: -1,
  },
];
function rowsForText(e) {
  let t = `${e.toUpperCase()} · `;
  return BACKGROUND_ROWS.map((e) => ({
    ...e,
    text: t,
  }));
}
function BackgroundRow(e) {
  let { text: n, top: r, dir: i, progress: a, still: o } = e,
    s = (e) => `${(i < 0 ? -e : e - 1) * (o ? 0 : 25)}%`;
  let c = useTransform(a, s),
    l = {
      top: r,
      x: c,
      fontSize: "clamp(5rem, 16vw, 15rem)",
    };
  let u = n.repeat(4);
  return (
    <motion.div
      className="absolute left-0 whitespace-nowrap font-campus font-black leading-none text-cream"
      style={l}
    >
      {u}
    </motion.div>
  );
}
export function BackgroundWords(e) {
  let { text: n } = e,
    r = useReducedMotion(),
    { scrollY: i, scrollYProgress: a } = useScroll(),
    o = (e) => (r ? 0 : e * 0.3);
  let s = useTransform(i, o),
    Cc_,
    l,
    u,
    d,
    f,
    p;
  {
    let e = n ? rowsForText(n) : BACKGROUND_ROWS;
    f = "pointer-events-none absolute inset-0 overflow-clip select-none";
    p = "true";
    Cc_ = motion.div;
    l = "absolute inset-0 opacity-[0.035]";
    u = {
      y: s,
    };
    let i = (e) => <BackgroundRow key={e.top} {...e} progress={a} still={r} />;
    d = e.map(i);
  }
  return (
    <div className={f} aria-hidden={p}>
      <Cc_ className={l} style={u}>
        {d}
      </Cc_>
    </div>
  );
}
