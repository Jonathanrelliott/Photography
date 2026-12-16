import { CalendarCheck, Images, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Accordion } from "../components/Accordion.jsx";
import { PAYMENTS_ENABLED } from "../lib/features.js";
import { COVERAGE_SUMMARY, PACKAGES_OVERVIEW } from "../lib/localSeo.js";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const g = [
  {
    key: "booking",
    label: "Booking & Payment",
    icon: CalendarCheck,
    faqs: [
      {
        q: "How much do EditGenlx sessions cost?",
        a: `${PACKAGES_OVERVIEW} ${COVERAGE_SUMMARY} Every package is listed with its full details on the booking page.`,
      },
      {
        q: "How do I book a session with EditGenlx?",
        a: PAYMENTS_ENABLED
          ? "Pick your package on the booking page, choose an open date from the calendar, and send your event details. You can pay right there to lock the date in, or submit without a package and get a quote by email."
          : "Pick your package on the booking page, choose an open date and start time from the calendar, and send your event details. EditGenlx confirms the date by email, or submit without a package and get a quote.",
      },
      {
        q: "How does payment work with EditGenlx?",
        a: PAYMENTS_ENABLED
          ? "Choosing a package takes you straight to a secure Stripe checkout, and your date is confirmed once the payment clears. If you would rather talk first, submit the booking request without a package and EditGenlx will follow up by email with a quote."
          : "Send your booking request with the package you want, and EditGenlx will confirm the date and send payment details by email. If you would rather talk first, submit the request without a package and you will get a quote instead.",
      },
      {
        q: "Is EditGenlx a studio or a single photographer?",
        a: "EditGenlx is a one-person operation. You work directly with the photographer from booking through delivery, with no studio team or hand-offs.",
      },
    ],
  },
  {
    key: "galleries",
    label: "Galleries & Delivery",
    icon: Images,
    faqs: [
      {
        q: "How do I get my photos after an EditGenlx shoot?",
        a: "EditGenlx emails you a private gallery link and PIN from no-reply@editgenlx.com. Click the link, enter your PIN, and your gallery unlocks for browsing, favoriting, and downloading full-resolution photos.",
      },
      {
        q: "How long does EditGenlx take to deliver a gallery?",
        a: "EditGenlx delivers galleries within 5 business days standard, or within 3 business days with the Elite package.",
      },
      {
        q: "Does EditGenlx include full-resolution digital files?",
        a: "Yes. Every EditGenlx package includes high-resolution digital downloads through a private online gallery.",
      },
      {
        q: "Can I share my EditGenlx gallery with family or teammates?",
        a: "Yes. Gallery owners can generate additional share links to send to family members or teammates, so nobody else needs your PIN.",
      },
      {
        q: "Can I browse EditGenlx galleries without a private link?",
        a: "Public and featured galleries can be browsed anytime on the galleries page. Private client galleries require the emailed link and PIN, and some are additionally locked with a viewing password.",
      },
      // Describes online photo sales, so it only shows while they're on.
      ...(PAYMENTS_ENABLED
        ? [
            {
              q: "Can I buy photos without booking a session?",
              a: "Yes. Open any gallery you have access to, select the photos you want, and check out there. No account is required, and your download link is emailed to you so it works from any device.",
            },
          ]
        : []),
    ],
  },
  {
    key: "area",
    label: "Where EditGenlx Shoots",
    icon: MapPin,
    faqs: [
      {
        q: "What areas does EditGenlx serve?",
        a: "EditGenlx is based in West Bend, Wisconsin and serves clients within about 50 miles, including Milwaukee, Waukesha, and Washington County. See the full service area for a list of nearby cities.",
      },
      {
        q: "What sports and events does EditGenlx photograph?",
        a: "EditGenlx photographs softball, baseball, football, basketball, lacrosse, and other youth and amateur team sports, plus community and team events, in and around West Bend, WI.",
      },
    ],
  },
];
const _ = [
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: g
      .flatMap((e) => e.faqs)
      .map(({ q: e, a: t }) => ({
        "@type": "Question",
        name: e,
        acceptedAnswer: {
          "@type": "Answer",
          text: t,
        },
      })),
  },
  breadcrumbJsonLd([
    {
      name: "Home",
      path: "/",
    },
    {
      name: "FAQ",
      path: "/faq",
    },
  ]),
];
function v() {
  let t = {
    title: "FAQ",
    description:
      "Answers to common questions about booking, pricing, payment, and gallery delivery for EditGenlx sports and event photography in West Bend, WI.",
    path: "/faq",
    jsonLd: _,
  };
  useSEO(t);
  let [r, i] = useState(g[0].key),
    Ca_,
    o,
    s,
    c,
    u,
    d,
    v;
  {
    let t = g.find((e) => e.key === r) || g[0];
    v = "w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100";
    c = "max-w-3xl mx-auto";
    u = (
      <div className="text-center mb-8 sm:mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#6cc255] tracking-wide mb-3">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
          Pick a topic, then tap a question to open the answer.
        </p>
      </div>
    );
    let n = g.map((e) => {
      let { key: t, label: n, icon: Ca_, faqs: o } = e;
      return (
        <button
          key={t}
          type="button"
          onClick={() => i(t)}
          className={`shrink-0 inline-flex items-center gap-1.5 min-h-11 pointer-fine:min-h-0 px-3.5 py-2 rounded-xl touch-manipulation text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${r === t ? "bg-[#6cc255] text-slate-950" : "bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-[#6cc255] hover:border-[#6cc255]/40"}`}
        >
          <Ca_ className="w-3.5 h-3.5" /> {n}
          <span className={r === t ? "text-slate-950/60" : "text-slate-600"}>{o.length}</span>
        </button>
      );
    });
    d = (
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 sm:justify-center">
        {n}
      </div>
    );
    Ca_ = Accordion;
    o = t.key;
    s = t.faqs.map(y);
  }
  return (
    <section className={v}>
      <div className={c}>
        {u}
        {d}
        <Ca_ key={o} items={s} />
        <div className="text-center mt-12">
          <p className="text-sm text-slate-400 mb-4">Still have a question?</p>
          <Link
            to="/booking"
            className="inline-block px-6 py-3 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all"
          >
            Get In Touch
          </Link>
        </div>
      </div>
    </section>
  );
}
function y(e) {
  let { q: t, a: n } = e;
  return {
    key: t,
    question: t,
    answer: <p>{n}</p>,
  };
}
export default v;
