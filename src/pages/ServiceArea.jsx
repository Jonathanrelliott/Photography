import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import {
  HOME_BASE,
  SERVICE_CITIES,
  SERVICE_COUNTIES,
  STARTING_PRICE,
  citiesInCounty,
  compassDirection,
  distanceMiles,
} from "../lib/localSeo.js";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const h = breadcrumbJsonLd([
  {
    name: "Home",
    path: "/",
  },
  {
    name: "Service Area",
    path: "/service-area",
  },
]);
function g(e) {
  let t = distanceMiles(HOME_BASE, e);
  return t < 1 ? "home base" : `${Math.round(t)} mi ${compassDirection(HOME_BASE, e)}`;
}
function _() {
  let n = {
    title: "Service Area — Sports Photography Near West Bend",
    description: `Every city and county EditGenlx covers for sports and event photography, within about ${HOME_BASE.radiusMiles} miles of West Bend, WI. No travel surcharge inside the radius.`,
    path: "/service-area",
    jsonLd: h,
  };
  useSEO(n);
  return (
    <section className="w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#6cc255] tracking-wide mb-3">
            Service Area
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            {"Based in West Bend, WI, EditGenlx travels about "}
            {HOME_BASE.radiusMiles}
            {
              " miles for sports and event photography — with no travel surcharge anywhere inside that radius."
            }
          </p>
        </div>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-10">
          That covers most of Washington, Ozaukee, and Waukesha counties, plus Milwaukee County and parts of
          Fond du Lac, Sheboygan, and Dodge. Packages start at ${STARTING_PRICE}
          {
            " regardless of which town the game is in. Every city below has its own page with pricing, the sports covered there, and how far it is from home base."
          }
        </p>
        <div className="space-y-10">{SERVICE_COUNTIES.map(v)}</div>
        <p className="text-xs sm:text-sm text-slate-400 text-center mt-12 mb-10">
          {"Don't see your town in the "}
          {SERVICE_CITIES.length}
          {
            " listed above? The radius is bigger than the list. Submit a booking request with your event location and we'll let you know if we can make it work."
          }
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/booking"
            className="w-full sm:w-auto px-6 py-3 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all text-center"
          >
            Book a Session
          </Link>
          <Link
            to="/sports"
            className="w-full sm:w-auto px-6 py-3 bg-slate-900/80 border border-[#6cc255]/60 text-[#6cc255] font-bold text-sm rounded-xl hover:bg-[#6cc255] hover:text-slate-950 transition-all text-center"
          >
            Sports We Photograph
          </Link>
        </div>
      </div>
    </section>
  );
}
function v(e) {
  let n = citiesInCounty(e.name);
  return (
    <div key={e.slug}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 pb-2 border-b border-slate-800">
        <h2 className="text-base sm:text-lg font-bold text-white">
          <Link
            to={`/sports-photographer/${e.slug}`}
            className="tap-area hover:text-[#6cc255] transition-colors"
          >
            {e.name}
          </Link>
        </h2>
        <Link
          to={`/sports-photographer/${e.slug}`}
          className="tap-area py-2 text-2xs font-semibold text-[#6cc255] hover:underline"
        >
          {e.name}
          {" sports photography →"}
        </Link>
      </div>
      {n.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">{n.map(y)}</div>
      ) : (
        <p className="text-xs text-slate-500">
          Covered county-wide — submit a booking request with the venue and date.
        </p>
      )}
    </div>
  );
}
function y(e) {
  return (
    <Link
      key={e.slug}
      to={`/sports-photographer/${e.slug}`}
      className="group flex items-center justify-between gap-2 min-h-12 px-3.5 py-2.5 bg-slate-900/40 border border-slate-800/80 rounded-xl hover:border-[#6cc255]/50 hover:bg-slate-900/70 transition-colors"
    >
      <span className="flex items-center gap-2 min-w-0">
        <MapPin className="w-3.5 h-3.5 text-[#6cc255] shrink-0" />
        <span className="text-sm font-semibold text-slate-200 group-hover:text-[#6cc255] transition-colors truncate">
          {e.name}
        </span>
      </span>
      <span className="text-3xs text-slate-500 shrink-0">{g(e)}</span>
    </Link>
  );
}
export default _;
