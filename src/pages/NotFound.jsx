import { Link } from "react-router-dom";
import { useSEO } from "../lib/useSEO.js";
export function NotFound() {
  let t = {
    title: "Page Not Found",
    noindex: true,
  };
  useSEO(t);
  return (
    <section className="w-full min-h-screen px-4 py-24 text-slate-100 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />
      <div className="absolute w-96 h-96 bg-[#6cc255]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="relative max-w-md mx-auto text-center z-10">
        <h1 className="text-7xl sm:text-8xl font-extrabold text-[#6cc255] tracking-tight drop-shadow-[0_0_30px_rgba(108,194,85,0.4)] mb-4">
          404
        </h1>
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Page Not Found</h2>
        <p className="text-sm sm:text-base text-slate-400 mb-8">
          Looks like this shot went out of bounds or the page doesn't exist anymore.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3 bg-[#6cc255] text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(108,194,85,0.4)] hover:bg-[#7ad362] transition-all text-center"
          >
            Back to Home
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
