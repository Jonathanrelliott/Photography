import { Check } from "lucide-react";
export function EarlyBirdIncludes(e) {
  let { description: n, includes: r, className: i } = e,
    a,
    c = Symbol.for("react.early_return_sentinel");
  bb0: {
    let e = r === undefined ? [] : r,
      o = i === undefined ? "" : i,
      u = (e || []).filter(Boolean);
    if (!n && !u.length) {
      c = null;
      break bb0;
    }
    let f = n && <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{n}</p>;
    a = (
      <div className={`rounded-2xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6 ${o}`}>
        <p className="text-3xs font-bold uppercase tracking-wider text-slate-500 mb-2">What you get</p>
        {f}
        {u.length > 0 && <ul className={`space-y-2 ${n ? "mt-4" : ""}`}>{u.map(l)}</ul>}
      </div>
    );
  }
  return c === Symbol.for("react.early_return_sentinel") ? a : c;
}
function l(e, t) {
  return (
    <li key={`${t}-${e}`} className="flex items-start gap-2.5 text-sm text-slate-300">
      <span className="mt-0.5 shrink-0 w-4 h-4 rounded-full bg-[#6cc255]/15 flex items-center justify-center">
        <Check className="w-2.5 h-2.5 text-[#6cc255]" />
      </span>
      <span>{e}</span>
    </li>
  );
}
export function earlyBirdWindow(e, t = new Date()) {
  let n = {
    launch: null,
    windowEnd: null,
    daysUntilLaunch: null,
    daysLeftInWindow: null,
  };
  if (!e)
    return {
      phase: "unscheduled",
      ...n,
    };
  if (e.enabled === false)
    return {
      phase: "off",
      ...n,
    };
  if (!e.launch_date)
    return {
      phase: "unscheduled",
      ...n,
    };
  let r = new Date(e.launch_date),
    i = new Date(r.getTime() + e.standard_price_window_days * 24 * 60 * 60 * 1e3),
    a = (e) => Math.max(0, Math.ceil((e.getTime() - t.getTime()) / 864e5));
  return t < r
    ? {
        phase: "pre_launch",
        launch: r,
        windowEnd: i,
        daysUntilLaunch: a(r),
        daysLeftInWindow: null,
      }
    : t <= i
      ? {
          phase: "standard_window",
          launch: r,
          windowEnd: i,
          daysUntilLaunch: null,
          daysLeftInWindow: a(i),
        }
      : {
          phase: "closed",
          launch: r,
          windowEnd: i,
          daysUntilLaunch: null,
          daysLeftInWindow: null,
        };
}
