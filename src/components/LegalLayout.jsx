import { Link } from "react-router-dom";
const a = [
  {
    path: "/terms",
    label: "Terms of Service",
  },
  {
    path: "/privacy",
    label: "Privacy Policy",
  },
  {
    path: "/refund-policy",
    label: "Refund & Cancellation",
  },
];
export function LegalSection(e) {
  let { id: n, title: a, children: o } = e;
  return (
    <section id={n} className="scroll-mt-28 space-y-3">
      <h2 className="text-lg sm:text-xl font-bold text-white">{a}</h2>
      <div className="text-sm text-slate-400 leading-relaxed space-y-3">{o}</div>
    </section>
  );
}
export function LegalSubsection(e) {
  let { title: n, children: a } = e;
  return (
    <div className="space-y-2 pt-1">
      <h3 className="text-sm font-bold text-slate-200">{n}</h3>
      <div className="space-y-3">{a}</div>
    </div>
  );
}
export function LegalList(e) {
  let { items: n } = e,
    a = n.map(l);
  return <ul className="space-y-1.5 pl-1">{a}</ul>;
}
function l(e, t) {
  return (
    <li key={t} className="flex gap-2.5">
      <span className="text-[#6cc255] mt-1.5 shrink-0 w-1 h-1 rounded-full bg-[#6cc255]" />
      <span>{e}</span>
    </li>
  );
}
export function LegalTable(e) {
  let { head: n, rows: a, highlightFirst: o } = e,
    s = o === undefined || o,
    c = n.map(d);
  let u;
  {
    let e = (e, t) => (
      <tr key={t} className="text-slate-400 align-top">
        {e.map((e, t) => (
          <td key={t} className={`px-3 py-2.5 ${t === 0 && s ? "text-slate-200 font-semibold" : ""}`}>
            {e}
          </td>
        ))}
      </tr>
    );
    u = a.map(e);
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead className="bg-slate-900/70 text-slate-300">
          <tr>{c}</tr>
        </thead>
        <tbody className="divide-y divide-slate-800">{u}</tbody>
      </table>
    </div>
  );
}
function d(e) {
  return (
    <th key={e} className="px-3 py-2.5 font-bold whitespace-nowrap">
      {e}
    </th>
  );
}
export function Callout(e) {
  let { children: n, tone: a } = e,
    o = a === undefined ? "neutral" : a,
    s = {
      neutral: "bg-slate-900/60 border-slate-700 text-slate-300",
      good: "bg-[#6cc255]/10 border-[#6cc255]/30 text-[#6cc255]",
      warn: "bg-amber-500/10 border-amber-500/30 text-amber-200/90",
    };
  let c = `p-4 border rounded-xl text-sm leading-relaxed ${s[o]}`;
  return <div className={c}>{n}</div>;
}
export function SupportEmail(e) {
  let { address: n } = e,
    a = n === undefined ? "support@editgenlx.com" : n,
    o = `mailto:${a}`;
  return (
    <a href={o} className="tap-area text-[#6cc255] underline underline-offset-2 break-words">
      {a}
    </a>
  );
}
export function LegalLayout(e) {
  let { title: o, lastUpdated: s, intro: c, toc: l, currentPath: u, children: d } = e,
    f = l === undefined ? [] : l;
  let m = f;
  let y = c && <p className="text-sm text-slate-400 leading-relaxed mt-4">{c}</p>;
  let x = a.map((e) => (
    <Link
      key={e.path}
      to={e.path}
      className={`inline-flex items-center min-h-11 pointer-fine:min-h-0 px-3.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors touch-manipulation ${e.path === u ? "bg-[#6cc255] text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-[#6cc255] hover:border-[#6cc255]/40"}`}
    >
      {e.label}
    </Link>
  ));
  let C = m.length > 0 && (
    <div className="mb-10 p-4 bg-slate-900/40 border border-slate-800 rounded-xl">
      <p className="text-3xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Contents</p>
      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0 sm:gap-y-1.5 text-sm sm:text-xs">
        {m.map(h)}
      </ol>
    </div>
  );
  return (
    <section className="prose-links w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100">
      <div className="max-w-3xl mx-auto">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-wider text-[#6cc255] font-semibold mb-2">EditGenlx</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">{o}</h1>
          <p className="text-xs text-slate-500">
            {"Last updated: "}
            {s}
          </p>
          {y}
        </header>
        <nav className="flex flex-wrap gap-2 mb-8">{x}</nav>
        {C}
        <div className="space-y-10">{d}</div>
        <footer className="mt-14 pt-6 border-t border-slate-800 text-xs text-slate-500 leading-relaxed space-y-2">
          <p>
            <strong className="text-slate-300">EditGenlx</strong>
            {" · West Bend, Wisconsin ·"} <SupportEmail />
          </p>
          <p className="italic">
            This document is provided as a general template and does not constitute legal advice. Have a
            licensed attorney review it against your actual business practices before relying on it.
          </p>
        </footer>
      </div>
    </section>
  );
}
function h(e, t) {
  return (
    <li key={e.id} className="flex items-center gap-2">
      <span className="text-slate-600 tabular-nums w-5 shrink-0">{t + 1}.</span>
      <a
        href={`#${e.id}`}
        className="flex-1 flex items-center min-h-11 pointer-fine:min-h-0 text-slate-400 hover:text-[#6cc255] transition-colors touch-manipulation"
      >
        {e.label}
      </a>
    </li>
  );
}
