import { CalendarCheck, Camera, MailCheck } from "lucide-react";
import { Link } from "react-router-dom";
const HOW_IT_WORKS_STEPS = [
  {
    icon: CalendarCheck,
    title: "Book Your Session",
    text: "Submit a booking request with your event details and preferred package. We'll follow up by email to confirm your date, location, and payment.",
  },
  {
    icon: Camera,
    title: "We Cover The Event",
    text: "On game day, we shoot full team and athlete-focused coverage: softball, baseball, football, lacrosse, and more, around West Bend, WI and within 50 miles.",
  },
  {
    icon: MailCheck,
    title: "Get Your Gallery",
    text: "Your private online gallery is emailed to you from no-reply@editgenlx.com with a secure link and PIN. Standard delivery is 5 days, or 3 days with the Elite package. Then download your full-resolution photos.",
  },
];
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-32 w-full px-4 sm:px-8 py-12 sm:py-16 border-t border-cream/10"
    >
      <div className="max-w-4xl mx-auto text-center mb-8 sm:mb-12">
        <h2 className="text-xl sm:text-3xl font-semibold text-[#6cc255] mb-1 sm:mb-2 tracking-wide">
          How It Works
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          From booking to your finished gallery serving West Bend, WI and the surrounding 50 miles.
        </p>
      </div>
      <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        {HOW_IT_WORKS_STEPS.map(renderStep)}
      </div>
      <p className="text-center text-xs sm:text-sm text-slate-400 mt-10 sm:mt-12">
        {"Want more detail? Read about "}
        <Link to="/about" className="tap-area text-[#6cc255] underline underline-offset-2">
          who we are
        </Link>
        {", browse the "}
        <Link to="/faq" className="tap-area text-[#6cc255] underline underline-offset-2">
          FAQ
        </Link>
        , or check the{" "}
        <Link to="/service-area" className="tap-area text-[#6cc255] underline underline-offset-2">
          full service area
        </Link>
        .
      </p>
    </section>
  );
}
function renderStep(e, t) {
  let { icon: Cn_, title: r, text: i } = e;
  return (
    <div key={r} className="text-center sm:text-left">
      <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#6cc255]/10 text-[#6cc255] flex items-center justify-center">
          <Cn_ className="w-4 h-4" />
        </span>
        <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">
          {"Step "}
          {t + 1}
        </span>
      </div>
      <h3 className="text-sm sm:text-base font-bold text-white mb-1.5">{r}</h3>
      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{i}</p>
    </div>
  );
}
