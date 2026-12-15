import { useState } from "react";
export function FadeInImage(e) {
  let n, r, s, c, l, u, d;
  ({ src: c, alt: n, fill: l, className: u, imgClassName: d, onError: s, ...r } = e);
  let f = l === undefined || l,
    p = u === undefined ? "" : u,
    m = d === undefined ? "" : d,
    h = {
      src: null,
      instant: false,
    };
  let [g, _] = useState(h),
    v = g.src === c,
    y = v && g.instant,
    b = !f && !v && !(r.width && r.height),
    x = `${f ? "absolute inset-0" : "relative"} block overflow-hidden ${b ? "min-h-48" : ""} ${p}`,
    S = `absolute inset-0 bg-slate-800/70 ${y ? "" : "transition-opacity duration-500"} ${v ? "opacity-0" : "animate-pulse"}`;
  let w = (e) => {
    e?.complete &&
      e.naturalWidth > 0 &&
      g.src !== c &&
      _({
        src: c,
        instant: true,
      });
  };
  let T = () =>
    _((e) =>
      e.src === c
        ? e
        : {
            src: c,
            instant: false,
          },
    );
  let E = `${f ? "absolute inset-0 w-full h-full" : "relative block w-full h-auto"} ease-out duration-700 ${y ? "transition-[scale]" : "transition-[opacity,filter,scale]"} ${v ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-sm scale-[1.02]"} ${m}`;
  return (
    <span className={x}>
      <span aria-hidden="true" className={S} />
      <img ref={w} src={c} alt={n} onLoad={T} onError={s} className={E} {...r} />
    </span>
  );
}
