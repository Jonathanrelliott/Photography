import { Camera, MapPin, User, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { STARTING_PRICE } from "../lib/localSeo.js";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const p = [
  {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About EditGenlx",
    url: "https://editgenlx.com/about",
    mainEntity: {
      "@id": "https://editgenlx.com/#business",
    },
  },
  breadcrumbJsonLd([
    {
      name: "Home",
      path: "/",
    },
    {
      name: "About",
      path: "/about",
    },
  ]),
];
function About() {
  let n = {
    title: "About the Photographer — West Bend, WI",
    description:
      "EditGenlx is a one-person sports and event photography business in West Bend, WI, covering youth, high school, and amateur sports within 50 miles. Galleries in 3-5 days.",
    path: "/about",
    jsonLd: p,
  };
  useSEO(n);
  return (
    <section className="w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#6cc255] tracking-wide mb-3">
            About EditGenlx
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Sports & event photography based in West Bend, WI, serving clients within 50 miles.
          </p>
        </div>
        <div className="space-y-6 text-sm sm:text-base text-slate-300 leading-relaxed">
          <p>
            EditGenlx is a sports and event photographer based in West Bend, Wisconsin, serving clients within
            about 50 miles. Packages start at ${STARTING_PRICE}, and every gallery is delivered within 3-5
            business days. EditGenlx is a one-person operation, so you'll work directly with the photographer
            from booking through delivery, not a studio team.
          </p>
          <p>
            EditGenlx photographs youth and amateur sports: softball, baseball, football, basketball,
            lacrosse, and more along with team and community events across the West Bend, Wisconsin area.
            Whether it's a single athlete's highlight moments or full-team game coverage, the goal is the
            same: capture the action and get it into your hands fast.
          </p>
          <p>
            Every session is delivered through a private online gallery, so athletes, parents, and coaches can
            browse, favorite, and download full-resolution photos without waiting on a third-party printing
            site or a slow email attachment.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          <div className="p-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-center">
            <MapPin className="w-6 h-6 text-[#6cc255] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-white mb-1">West Bend, WI</h3>
            <p className="text-xs text-slate-400">
              {"Based locally, serving clients within 50 miles "}{" "}
              <Link to="/service-area" className="tap-area text-[#6cc255] underline underline-offset-2">
                see the full service area
              </Link>
              .
            </p>
          </div>
          <div className="p-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-center">
            <Camera className="w-6 h-6 text-[#6cc255] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-white mb-1">Sports & Events</h3>
            <p className="text-xs text-slate-400">
              Team coverage and athlete-focused shoots for softball, baseball, football, basketball, lacrosse,
              and more.
            </p>
          </div>
          <div className="p-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-center">
            <Zap className="w-6 h-6 text-[#6cc255] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-white mb-1">Fast Delivery</h3>
            <p className="text-xs text-slate-400">
              Private galleries delivered in 5 business days standard, or 3 days with priority delivery.
            </p>
          </div>
          <div className="p-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-center">
            <User className="w-6 h-6 text-[#6cc255] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-white mb-1">One-Person Operation</h3>
            <p className="text-xs text-slate-400">
              No studio team and no hand-offs. You work directly with the photographer from booking through
              delivery.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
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
      </div>
    </section>
  );
}
export default About;
