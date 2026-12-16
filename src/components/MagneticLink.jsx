import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
const MotionLink = motion.create(Link);
export function MagneticLink(e) {
  let { to: n, onClick: r, children: i, className: a, strength: o, field: s } = e,
    c = a === undefined ? "" : a,
    l = o === undefined ? 0.35 : o,
    u = s === undefined ? 36 : s,
    d = useReducedMotion(),
    f = useRef(null),
    p = useMotionValue(0),
    m = useMotionValue(0),
    h = {
      stiffness: 180,
      damping: 15,
      mass: 0.4,
    };
  let g = useSpring(p, h),
    _ = {
      stiffness: 180,
      damping: 15,
      mass: 0.4,
    };
  let v = useSpring(m, _),
    y = useTransform(g, magnetY),
    b = useTransform(v, magnetX),
    x = (e) => {
      if (d || !f.current) return;
      let t = f.current.getBoundingClientRect();
      p.set((e.clientX - (t.left + t.width / 2)) * l);
      m.set((e.clientY - (t.top + t.height / 2)) * l);
    };
  let S = x,
    C = () => {
      p.set(0);
      m.set(0);
    };
  let w = C,
    T = n ? MotionLink : motion.button,
    E = n
      ? {
          to: n,
        }
      : {
          type: "button",
          onClick: r,
        };
  let D = E,
    O = -u,
    k = {
      padding: u,
      margin: O,
    };
  let A = {
    x: g,
    y: v,
  };
  let ee = {
    scale: 0.95,
  };
  let te = `relative inline-flex items-center justify-center cursor-pointer select-none ${c}`,
    ne = {
      x: y,
      y: b,
    };
  return (
    <div ref={f} onMouseMove={S} onMouseLeave={w} className="inline-block" style={k}>
      <T {...D} style={A} whileTap={ee} className={te}>
        <motion.span style={ne} className="relative inline-flex items-center gap-2">
          {i}
        </motion.span>
      </T>
    </div>
  );
}
function magnetX(e) {
  return e * 0.45;
}
function magnetY(e) {
  return e * 0.45;
}
