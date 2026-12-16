import { Link } from "react-router-dom";
import { Accordion } from "../Accordion.jsx";
import {
  COVERAGE_SUMMARY,
  DOWNLOAD_SUMMARY,
  PRIORITY_SUMMARY,
  SERVICES,
  SERVICE_CITIES,
  SPORTS,
} from "../../lib/localSeo.js";
import { PACKAGE_CATEGORIES, formatPrice, packagesForCategory } from "../../lib/pricing.js";
import { usePackages } from "../../lib/usePackages.js";
const DETAIL_CITY_SLUGS = [
  "west-bend-wi",
  "milwaukee-wi",
  "waukesha-wi",
  "hartford-wi",
  "germantown-wi",
  "menomonee-falls-wi",
  "cedarburg-wi",
  "mequon-wi",
];
const DETAIL_ITEMS = [
  {
    key: "sports",
    question: "Which sports and events get photographed",
    answer: (
      <>
        <p>
          Most of the work is youth and amateur team sports: softball, baseball, football, basketball, and
          lacrosse. Other field and court sports are fine too, just ask when you book. Besides games,
          EditGenlx shoots team and community events like tournaments, senior nights, banquets, fundraisers,
          and end-of-season gatherings around Washington County.
        </p>
        <p>
          Coverage comes in two styles. <strong className="text-slate-100">Athlete-focused</strong>
          {
            " photography follows one player for the whole game, so the finished gallery is built around that athlete."
          }{" "}
          <strong className="text-slate-100">Full team coverage</strong>
          {
            " spreads the shooting across the roster, which is what most teams and booster clubs want when one booking has to cover every family."
          }
        </p>
      </>
    ),
  },
  {
    key: "gameday",
    question: "How game-day coverage works",
    answer: (
      <>
        <p>
          Booking starts with a request that includes your event details and the package you want. EditGenlx
          replies by email to confirm the date, the location, and payment. That reply comes from the
          photographer, so anything unusual about the venue or the schedule gets sorted out before game day.
        </p>
        <p>
          {"Coverage length is the main difference between packages. "}
          {COVERAGE_SUMMARY}
          {
            " A full-game booking means late innings and fourth quarters get the same attention as the first pitch; a fixed window works for a scrimmage, one half, or an event where a shorter visit is enough."
          }
        </p>
      </>
    ),
  },
  {
    key: "delivery",
    question: "What you get back, and how fast",
    answer: (
      <>
        <p>
          {
            "Every session is delivered as a private online gallery instead of an email attachment or a print-shop upsell page. A link and a PIN arrive from no-reply@editgenlx.com. Open the link, enter the PIN, and the gallery unlocks so you can browse, favorite, and download. High-resolution digital files are included in every package. "
          }
          {DOWNLOAD_SUMMARY}
        </p>
        <p>
          {"Standard delivery is five business days. "}
          {PRIORITY_SUMMARY}
          {
            " That matters when photos need to reach a team or a recruiting profile while the game is still recent. Gallery owners can also generate extra share links, so grandparents and teammates can see the photos without passing your PIN around. Public and"
          }{" "}
          <Link to="/galleries" className="tap-area text-[#6cc255] underline underline-offset-2">
            featured galleries
          </Link>{" "}
          can be browsed anytime with no link or PIN.
        </p>
      </>
    ),
  },
  {
    key: "packages",
    question: "Choosing between the six packages",
    answer: (
      <>
        <p>
          {"Six packages, in two tiers of three. The "}
          <strong className="text-slate-100">team</strong>{" "}
          {
            "tier covers the whole roster from one booking — what coaches, team parents, and booster clubs book. The "
          }
          <strong className="text-slate-100">individual athlete</strong>
          {
            " tier builds the whole shoot around one player, which is what a family books for a season or a recruiting profile. The pricing section above and the"
          }{" "}
          <Link to="/booking" className="tap-area text-[#6cc255] underline underline-offset-2">
            booking page
          </Link>{" "}
          both show one tier at a time.
        </p>
        {PACKAGE_CATEGORIES.map((e) => (
          <div key={e.key}>
            <p className="text-slate-100 font-semibold mb-1">{e.label}</p>
            <ul className="space-y-1.5 pl-0 list-none">
              {packagesForCategory(e.key).map((e) => (
                <li key={e.key} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-[#6cc255] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-slate-100">
                      {e.name}
                      {" ("}
                      {formatPrice(e.priceCents)})
                    </strong>{" "}
                    {e.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </>
    ),
  },
  {
    key: "area",
    question: "Where EditGenlx shoots",
    answer: (
      <p>
        Based in West Bend, WI, EditGenlx travels about 50 miles for sports and event photography. That covers
        most of Washington, Ozaukee, and Waukesha counties plus parts of Milwaukee, Fond du Lac, and Sheboygan
        counties. Cities in range include Milwaukee, Waukesha, West Allis, Wauwatosa, Mequon, Cedarburg,
        Grafton, Port Washington, Germantown, Menomonee Falls, Hartford, Slinger, Jackson, Richfield, Fond du
        Lac, Sheboygan, and Kewaskum. If your town is not on that list, send the booking request anyway and
        ask. The{" "}
        <Link to="/service-area" className="tap-area text-[#6cc255] underline underline-offset-2">
          service area page
        </Link>{" "}
        has the full picture.
      </p>
    ),
  },
];
function LinkGroup(e) {
  let { heading: n, links: r, more: i } = e;
  let o = r.map(renderLink);
  return (
    <div className="mb-6 last:mb-0">
      <h3 className="text-2xs uppercase tracking-[0.15em] text-slate-500 mb-2.5">{n}</h3>
      <div className="flex flex-wrap gap-2">
        {o}
        <Link
          to={i.path}
          className="inline-flex items-center min-h-11 pointer-fine:min-h-0 px-3.5 sm:px-3 py-1.5 border border-[#6cc255]/40 rounded-lg text-xs font-semibold text-[#6cc255] hover:bg-[#6cc255] hover:text-slate-950 transition-colors"
        >
          {i.label}
          {" →"}
        </Link>
      </div>
    </div>
  );
}
function renderLink(e) {
  let { label: t, path: n } = e;
  return (
    <Link
      key={n}
      to={n}
      className="inline-flex items-center min-h-11 pointer-fine:min-h-0 px-3.5 sm:px-3 py-1.5 bg-slate-900/50 border border-slate-800/80 rounded-lg text-xs text-slate-300 hover:text-[#6cc255] hover:border-[#6cc255]/50 transition-colors"
    >
      {t}
    </Link>
  );
}
export function Details() {
  usePackages();
  return (
    <section
      id="details"
      className="scroll-mt-32 w-full px-4 sm:px-8 py-12 sm:py-16 border-t border-cream/10"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-3xl font-semibold text-[#6cc255] mb-1 sm:mb-2 tracking-wide">
            Sports Photography Around West Bend, Wisconsin
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            What gets covered, how a shoot runs, and what lands in your inbox afterward.
          </p>
        </div>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8">
          EditGenlx is sports and event photography run by one photographer out of West Bend, Wisconsin. The
          same person answers your first email, shoots the game, edits the photos, and sends the gallery. You
          will not get passed between a booking desk and whoever happens to be free on game day.
        </p>
        <Accordion items={DETAIL_ITEMS} />
        <nav
          aria-label="Sports, services, and towns covered"
          className="mt-12 sm:mt-14 pt-8 border-t border-slate-900"
        >
          <LinkGroup
            heading="By sport"
            links={SPORTS.map(sportLink)}
            more={{
              label: "All sports",
              path: "/sports",
            }}
          />
          <LinkGroup
            heading="By kind of booking"
            links={SERVICES.map(serviceLink)}
            more={{
              label: "All services",
              path: "/services",
            }}
          />
          <LinkGroup
            heading="By town"
            links={DETAIL_CITY_SLUGS.map(cityLink)}
            more={{
              label: "Every city and county covered",
              path: "/service-area",
            }}
          />
        </nav>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 sm:mt-12">
          <Link
            to="/booking"
            className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 py-3 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all text-center"
          >
            Book a Session
          </Link>
          <Link
            to="/faq"
            className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center px-6 py-3 bg-slate-900/80 border border-[#6cc255]/60 text-[#6cc255] font-bold text-sm rounded-xl hover:bg-[#6cc255] hover:text-slate-950 transition-all text-center"
          >
            Read the FAQ
          </Link>
        </div>
      </div>
    </section>
  );
}
function cityLink(e) {
  return {
    label: SERVICE_CITIES.find((t) => t.slug === e).name,
    path: `/sports-photographer/${e}`,
  };
}
function serviceLink(e) {
  return {
    label: e.name,
    path: `/services/${e.slug}`,
  };
}
function sportLink(e) {
  return {
    label: e.name,
    path: `/sports/${e.slug}`,
  };
}
