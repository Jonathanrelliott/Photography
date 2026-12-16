import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
function AccordionItem(e) {
  let { question: n, children: r, open: i, onToggle: a, tone: o } = e,
    s = o === undefined ? "default" : o,
    c = useId(),
    l = `overflow-hidden rounded-2xl border transition-colors ${i ? "border-[#6cc255]/50 bg-slate-900/60" : "border-slate-800/80 bg-slate-900/30 hover:border-slate-700"} ${s === "default" ? "" : "rounded-xl"}`,
    u = `text-sm sm:text-base font-bold ${i ? "text-[#6cc255]" : "text-white"}`;
  let f = `w-4 h-4 shrink-0 transition-transform duration-300 ${i ? "rotate-180 text-[#6cc255]" : "text-slate-500"}`;
  let h = `grid transition-all duration-300 ease-out ${i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`;
  return (
    <div className={l}>
      <button
        type="button"
        onClick={a}
        aria-expanded={i}
        aria-controls={c}
        className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-6 py-4 cursor-pointer"
      >
        <span className={u}>{n}</span>
        <ChevronDown className={f} />
      </button>
      <div id={c} role="region" className={h}>
        <div className="overflow-hidden">
          <div className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-400 leading-relaxed space-y-3">
            {r}
          </div>
        </div>
      </div>
    </div>
  );
}
export function Accordion(e) {
  let { items: n, allowMultiple: r, className: i } = e,
    a = r !== undefined && r,
    o = i === undefined ? "space-y-3" : i,
    [s, c] = useState(emptySet),
    l = (e) => {
      c((t) => {
        if (!a) return new Set();
        let n = new Set(t);
        return (n.has(e) ? n.delete(e) : n.add(e), n);
      });
    };
  let u = l,
    d;
  {
    let e = (e) => {
      let t = e.key ?? e.question;
      return (
        <AccordionItem key={t} question={e.question} open={s.has(t)} onToggle={() => u(t)}>
          {e.answer}
        </AccordionItem>
      );
    };
    d = n.map(e);
  }
  return <div className={o}>{d}</div>;
}
function emptySet() {
  return new Set();
}
