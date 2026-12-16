import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { dropInItem, revealOnView, staggerContainer } from "./Hero.jsx";
import { SERVICES } from "../../lib/localSeo.js";
const SERVICE_SECTIONS = [
  {
    id: "event-coverage",
    kicker: "01",
    title: "Event Coverage",
    blurb:
      "Live action from the whole game, tournament, or night — shot from the sideline and delivered as a private gallery.",
    slugs: ["game-day-action-coverage", "tournament-coverage"],
  },
  {
    id: "school-sports",
    kicker: "02",
    title: "Youth & High School",
    blurb: "Club, rec, travel, varsity, and JV — coverage built around one athlete or the entire team.",
    slugs: ["youth-sports-photography", "high-school-sports-photography"],
  },
];
const SERVICES_BY_SLUG = Object.fromEntries(SERVICES.map((e) => [e.slug, e]));
export function ServiceSections() {
  return (
    <div className="w-full px-4 sm:px-8 pt-4 sm:pt-8 pb-8">
      <div className="max-w-6xl mx-auto space-y-20 sm:space-y-28">
        {SERVICE_SECTIONS.map(renderServiceSection)}
      </div>
    </div>
  );
}
function renderServiceSection(e) {
  return (
    <motion.section
      key={e.id}
      id={e.id}
      variants={staggerContainer}
      {...revealOnView}
      className="scroll-mt-32 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14"
    >
      <motion.div variants={dropInItem}>
        <span className="font-varsity text-accent text-sm tracking-[0.3em]">{e.kicker}</span>
        <h2 className="mt-2 text-4xl sm:text-5xl font-black text-cream leading-none">{e.title}</h2>
        <p className="mt-4 text-cream/70 max-w-md">{e.blurb}</p>
      </motion.div>
      <ul className="grid gap-4 sm:grid-cols-2 list-none p-0">{e.slugs.map(renderServiceCard)}</ul>
    </motion.section>
  );
}
function renderServiceCard(e) {
  let t = SERVICES_BY_SLUG[e];
  return t ? (
    <motion.li key={e} variants={dropInItem}>
      <Link
        to={`/services/${e}`}
        className="group relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-cream/10 bg-ink-soft/60 p-5 sm:p-6 transition-colors duration-300 hover:border-accent/60"
      >
        <span
          className="absolute inset-0 origin-bottom scale-y-0 bg-accent/10 transition-transform duration-500 ease-out group-hover:scale-y-100"
          aria-hidden="true"
        />
        <span className="relative flex items-start justify-between gap-4">
          <span className="font-varsity text-lg sm:text-xl font-bold text-cream group-hover:text-accent transition-colors">
            {t.name}
          </span>
          <ArrowUpRight className="w-5 h-5 shrink-0 text-cream/40 transition-all duration-300 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
        <span className="relative text-cream/65 text-[0.95em] leading-relaxed">{t.tagline}</span>
      </Link>
    </motion.li>
  ) : null;
}
