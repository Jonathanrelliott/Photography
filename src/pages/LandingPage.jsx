import { ArrowRight, MapPin } from "lucide-react";
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { Accordion } from "../components/Accordion.jsx";
import {
  areaLandingPage,
  faqSchema,
  getService,
  getServiceArea,
  getSport,
  serviceLandingPage,
  servicesHubPage,
  sportLandingPage,
  sportsHubPage,
} from "../lib/localSeo.js";
import { useSEO } from "../lib/useSEO.js";
import { NotFound } from "./NotFound.jsx";
const x = {
  location: (e) => {
    let t = getServiceArea(e);
    return t ? areaLandingPage(t) : null;
  },
  sport: (e) => {
    let t = getSport(e);
    return t ? sportLandingPage(t) : null;
  },
  service: (e) => {
    let t = getService(e);
    return t ? serviceLandingPage(t) : null;
  },
  sportsHub: () => sportsHubPage(),
  servicesHub: () => servicesHubPage(),
};
function S(e) {
  let { links: n } = e,
    r = n.map(C);
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4 list-none p-0">
      {r}
    </ul>
  );
}
function C(e) {
  let { label: t, path: n, note: i } = e;
  return (
    <li key={n + t}>
      <Link
        to={n}
        className="group flex items-start gap-2 h-full min-h-11 px-3.5 py-2.5 touch-manipulation bg-slate-900/40 border border-slate-800/80 rounded-xl hover:border-[#6cc255]/50 hover:bg-slate-900/70 transition-colors"
      >
        <ArrowRight className="w-3.5 h-3.5 mt-0.5 text-[#6cc255] shrink-0 transition-transform group-hover:translate-x-0.5" />
        <span className="min-w-0">
          <span className="block text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-[#6cc255] transition-colors">
            {t}
          </span>
          {i ? (
            <span className="block text-2xs text-slate-500 mt-0.5">{i}</span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}
function w(e) {
  let { kind: i } = e,
    { slug: o } = useParams(),
    c = useMemo(() => x[i]?.(o) || null, [i, o]);
  let l = c,
    u = useMemo(() => (l ? [...l.jsonLd, ...(l.faqs.length ? [faqSchema(l.faqs)] : [])] : null), [l]);
  let d = u,
    f = l?.title,
    g = l?.description,
    _ = l?.path;
  useSEO({ title: f, description: g, path: _, jsonLd: d });
  if (!l) return <NotFound />;
  let A = l.intro.map(k);
  let M = l.sections.map(E);
  let P = l.faqs.length ? (
    <section className="mt-16">
      <h2 className="text-lg sm:text-xl font-bold text-white mb-4">
        Common questions
      </h2>
      <Accordion items={l.faqs.map(T)} />
    </section>
  ) : null;
  return (
    <section className="prose-links w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100">
      <article className="max-w-3xl mx-auto">
        <header className="mb-10 sm:mb-12">
          <p className="flex items-center justify-center gap-1.5 text-2xs uppercase tracking-[0.15em] text-slate-500 mb-3">
            <MapPin className="w-3 h-3 text-[#6cc255]" />
            {l.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#6cc255] tracking-wide mb-4 text-center">
            {l.h1}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed text-center">
            {l.lede}
          </p>
        </header>
        <div className="space-y-4 mb-12">{A}</div>
        <div className="space-y-12">{M}</div>
        {P}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-14">
          <Link
            to="/booking"
            className="w-full sm:w-auto px-6 py-3 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all text-center"
          >
            Book a Session
          </Link>
          <Link
            to="/galleries"
            className="w-full sm:w-auto px-6 py-3 bg-slate-900/80 border border-[#6cc255]/60 text-[#6cc255] font-bold text-sm rounded-xl hover:bg-[#6cc255] hover:text-slate-950 transition-all text-center"
          >
            Browse Galleries
          </Link>
        </div>
      </article>
    </section>
  );
}
function T(e) {
  let { q: t, a: n } = e;
  return {
    key: t,
    question: t,
    answer: <p>{n}</p>,
  };
}
function E(e) {
  return (
    <section key={e.heading}>
      <h2 className="text-lg sm:text-xl font-bold text-white mb-3">
        {e.heading}
      </h2>
      {(e.paragraphs || []).map(O)}
      {e.bullets?.length ? (
        <ul className="space-y-2 mt-4 list-none p-0">{e.bullets.map(D)}</ul>
      ) : null}
      {e.links?.length ? <S links={e.links} /> : null}
    </section>
  );
}
function D(e) {
  return (
    <li key={e} className="flex items-start gap-2.5 text-sm text-slate-300">
      <span
        className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#6cc255] shrink-0"
        aria-hidden="true"
      />
      {e}
    </li>
  );
}
function O(e) {
  return (
    <p
      key={e}
      className="text-sm sm:text-base text-slate-400 leading-relaxed mb-3"
    >
      {e}
    </p>
  );
}
function k(e) {
  return (
    <p key={e} className="text-sm sm:text-base text-slate-400 leading-relaxed">
      {e}
    </p>
  );
}
export default w;
