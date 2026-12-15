import { useEffect, useId, useState } from "react";
export const WATERMARK_STYLES = [
  {
    value: "tiled",
    label: "Tiled",
    description:
      "Repeats diagonally across the whole photo, drifting slowly along the rows. Hardest to crop out.",
  },
  {
    value: "center",
    label: "Centered",
    description: "One mark across the middle. Bold, but leaves the edges clean.",
  },
  {
    value: "corner",
    label: "Corner",
    description: "Small mark in the bottom corner. Least intrusive, easiest to crop.",
  },
  {
    value: "wavy",
    label: "Wavy",
    description: "Intersecting wavy lines woven across the photo, slowly drifting top to bottom.",
  },
];
export const WATERMARK_COLORS = [
  {
    value: "#ffffff",
    label: "White",
  },
  {
    value: "#000000",
    label: "Black",
  },
  {
    value: "#6cc255",
    label: "Brand green",
  },
  {
    value: "#f8fafc",
    label: "Off-white",
  },
  {
    value: "#facc15",
    label: "Amber",
  },
];
const c = (e, t, n, r) => {
  let i = Number(e);
  return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
};
export function resolveWatermark(e) {
  return {
    enabled: !!e?.watermark_enabled,
    text: (e?.watermark_text || "").trim() || "EditGenlx",
    style: WATERMARK_STYLES.some((t) => t.value === e?.watermark_style) ? e.watermark_style : "tiled",
    opacity: c(e?.watermark_opacity, 0.02, 1, 0.18),
    scale: c(e?.watermark_scale, 0.4, 3, 1),
    rotation: c(e?.watermark_rotation, -90, 90, -30),
    color: /^#[0-9a-f]{6}$/i.test(e?.watermark_color || "") ? e.watermark_color : "#ffffff",
    identifyViewer: !!e?.watermark_identify_viewer,
    hideForOwner: e?.watermark_hide_for_owner !== false,
    hideForAdmin: !!e?.watermark_hide_for_admin,
  };
}
function u(e, t) {
  if (!e.identifyViewer) return e.text;
  let n = t?.username || t?.email || null;
  return n ? `${e.text} · ${n}` : e.text;
}
export function shouldShowWatermark(e, { isOwner: t = false, isAdmin: n = false } = {}) {
  let r = resolveWatermark(e);
  return r.enabled ? (n ? !r.hideForAdmin : !(t && r.hideForOwner)) : false;
}
function p() {
  let [t, n] = useState(m),
    r,
    o;
  return (
    (r = () => {
      if (typeof window > "u" || !window.matchMedia) return;
      let e = window.matchMedia("(prefers-reduced-motion: reduce)"),
        t = (e) => n(!e.matches);
      return (e.addEventListener("change", t), () => e.removeEventListener("change", t));
    }),
    (o = []),
    useEffect(r, o),
    t
  );
}
function m() {
  return (
    typeof window > "u" ||
    !window.matchMedia ||
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
export function WatermarkOverlay(e) {
  let { settings: n, viewer: r, className: o } = e,
    s = o === undefined ? "" : o,
    c = useId(),
    l;
  {
    let e = /:/g;
    l = c.replace(e, "");
  }
  let d = l,
    m = p();
  if (!n) return null;
  let h = u(n, r);
  let g = h,
    _ = 16 * n.scale,
    v = Math.max(120, g.length * _ * 0.62 + _ * 4),
    y = _ * 5.5,
    b = n.color,
    x = n.opacity,
    S = n.color === "#000000" ? "#ffffff" : "#000000",
    C = n.opacity * 0.35,
    w = Math.max(0.5, _ / 22),
    T = {
      fill: b,
      fillOpacity: x,
      fontSize: _,
      fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      fontWeight: 700,
      stroke: S,
      strokeOpacity: C,
      strokeWidth: w,
      paintOrder: "stroke",
    };
  let E = T;
  if (n.style === "tiled") {
    let e = Math.max(12, y / 5),
      r = `absolute inset-0 w-full h-full pointer-events-none select-none ${s}`,
      i = `rotate(${n.rotation})`,
      a = y / 2;
    let c = m && (
      <animateTransform
        attributeName="patternTransform"
        type="translate"
        additive="sum"
        values={`0 0; 0 ${y}`}
        dur={`${e}s`}
        repeatCount="indefinite"
      />
    );
    let u = `url(#${d})`;
    return (
      <svg aria-hidden="true" className={r} preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={d} width={v} height={y} patternUnits="userSpaceOnUse" patternTransform={i}>
            <text x="0" y={a} dominantBaseline="middle" {...E}>
              {g}
            </text>
            {c}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={u} />
      </svg>
    );
  }
  if (n.style === "wavy") {
    let e = y * 0.16,
      r = Math.max(1, _ / 16),
      i = y * 0.28,
      a = y * 0.72,
      o,
      c,
      l,
      u,
      p,
      h,
      b,
      x,
      S,
      C;
    {
      let m = [i, a],
        g = [v * 0.28, v * 0.72],
        _ = (t) =>
          `M 0,${t} C ${v * 0.17},${t - e} ${v * 0.33},${t - e} ${v * 0.5},${t} C ${v * 0.67},${t + e} ${v * 0.83},${t + e} ${v},${t}`,
        w = (t) =>
          `M ${t},0 C ${t - e},${y * 0.17} ${t - e},${y * 0.33} ${t},${y * 0.5} C ${t + e},${y * 0.67} ${t + e},${y * 0.83} ${t},${y}`;
      o = Math.max(12, y / 5);
      let T = {
        fill: "none",
        stroke: n.color,
        strokeOpacity: n.opacity,
        strokeWidth: r,
        strokeLinecap: "round",
      };
      x = "true";
      S = `absolute inset-0 w-full h-full pointer-events-none select-none ${s}`;
      C = "xMidYMid slice";
      c = d;
      l = v;
      u = y;
      p = "userSpaceOnUse";
      h = m.map((e, t) => <path key={`h${t}`} d={_(e)} {...T} />);
      b = g.map((e, t) => <path key={`v${t}`} d={w(e)} {...T} />);
    }
    let w = v / 2,
      T = y / 2;
    let O = m && (
      <animateTransform
        attributeName="patternTransform"
        type="translate"
        values={`0 0; 0 ${y}`}
        dur={`${o}s`}
        repeatCount="indefinite"
      />
    );
    let A = `url(#${d})`;
    return (
      <svg aria-hidden={x} className={S} preserveAspectRatio={C}>
        <defs>
          <pattern id={c} width={l} height={u} patternUnits={p}>
            {h}
            {b}
            <text x={w} y={T} textAnchor="middle" dominantBaseline="middle" {...E}>
              {g}
            </text>
            {O}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={A} />
      </svg>
    );
  }
  if (n.style === "corner") {
    let e = `absolute inset-0 w-full h-full pointer-events-none select-none ${s}`,
      n = _ * 0.85;
    return (
      <svg aria-hidden="true" className={e}>
        <text x="97%" y="95%" textAnchor="end" dominantBaseline="auto" {...E} fontSize={n}>
          {g}
        </text>
      </svg>
    );
  }
  let D = `absolute inset-0 w-full h-full pointer-events-none select-none ${s}`,
    O = `rotate(${n.rotation} 50 50)`,
    k = Math.max(4, (100 / Math.max(g.length, 8)) * 1.5 * n.scale),
    A = 0.2 * n.scale;
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={D}>
      <text
        x="50"
        y="50"
        textAnchor="middle"
        dominantBaseline="middle"
        transform={O}
        {...E}
        fontSize={k}
        strokeWidth={A}
      >
        {g}
      </text>
    </svg>
  );
}
