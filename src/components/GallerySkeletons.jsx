import { DEFAULT_ASPECT_RATIO } from "../lib/photoAspect.js";
function Ca_(e) {
  let { className: n, style: a } = e,
    o = `bg-slate-800/60 animate-pulse ${n === undefined ? "" : n}`;
  return <div className={o} style={a} aria-hidden="true" />;
}
const o = ["4 / 3", "3 / 4", "4 / 3", "3 / 4", "3 / 4", "4 / 3", "4 / 3", "3 / 4"];
export function GalleryDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading gallery">
      <Ca_ className="h-80 sm:h-136 rounded-2xl mb-4 sm:mb-6" />
      <Ca_ className="h-4 w-2/3 max-w-md rounded-full mb-3" />
      <Ca_ className="h-3 w-1/3 max-w-xs rounded-full mb-10" />
      <div className="-mx-3 sm:mx-0 columns-2 md:columns-3 lg:columns-4 2xl:columns-5 gap-1.5 sm:gap-3">
        {o.map(c)}
      </div>
      <span className="sr-only">Loading gallery…</span>
    </div>
  );
}
function c(e, t) {
  return (
    <Ca_
      key={t}
      className="mb-1.5 sm:mb-3 break-inside-avoid rounded-md sm:rounded-lg"
      style={{
        aspectRatio: e,
        animationDelay: `${t * 110}ms`,
      }}
    />
  );
}
export function GalleryCardSkeleton(e) {
  let { delay: o } = e,
    s = o === undefined ? 0 : o,
    c = {
      aspectRatio: DEFAULT_ASPECT_RATIO,
    };
  let l = `${s}ms`;
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40"
      style={c}
      aria-hidden="true"
    >
      <Ca_
        className="absolute inset-0"
        style={{
          animationDelay: l,
        }}
      />
      <div className="absolute bottom-0 inset-x-0 p-5 space-y-2">
        <div className="h-4 w-3/5 rounded-full bg-slate-700/70" />
        <div className="h-3 w-2/5 rounded-full bg-slate-700/50" />
      </div>
    </div>
  );
}
