import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { dropInItem, revealOnView, staggerContainer } from "./Hero.jsx";
import { listGalleries } from "../../lib/api.js";
import { DEFAULT_ASPECT_RATIO } from "../../lib/photoAspect.js";
function CarouselArrow(e) {
  let { dir: n, onClick: r, className: i } = e,
    a = i === undefined ? "" : i,
    Co_ = n === "left" ? ArrowLeft : ArrowRight,
    s = `flex items-center justify-center w-14 h-14 pointer-fine:w-12 pointer-fine:h-12 rounded-full border border-cream/15 bg-ink-soft/60 text-cream hover:bg-accent hover:border-accent hover:text-ink transition-colors cursor-pointer ${a}`,
    c = `Scroll ${n}`;
  return (
    <button onClick={r} className={s} aria-label={c}>
      <Co_ className="w-6 h-6 pointer-fine:w-5 pointer-fine:h-5" />
    </button>
  );
}
export function FeaturedArchive() {
  let e = useRef(null),
    [t, n] = useState([]),
    [r, i] = useState(true);
  useEffect(() => {
    let e = false;
    return (
      (async () => {
        try {
          let { galleries: t } = await listGalleries({
            status: "online",
          });
          if (e) return;
          let r = (t || [])
            .filter((e) => e.featured)
            .sort((e, t) => (e.featured_order ?? 1 / 0) - (t.featured_order ?? 1 / 0));
          n((r.length ? r : t || []).slice(0, 6));
        } catch {
          e || n([]);
        } finally {
          e || i(false);
        }
      })(),
      () => {
        e = true;
      }
    );
  }, []);
  let a = (t) => {
    if (e.current) {
      let { scrollLeft: n, clientWidth: r } = e.current,
        i = r * 0.75;
      e.current.scrollTo({
        left: t === "left" ? n - i : n + i,
        behavior: "smooth",
      });
    }
  };
  return !r && t.length === 0 ? null : (
    <motion.section
      id="featured-gallery"
      variants={staggerContainer}
      {...revealOnView}
      className="scroll-mt-32 w-full px-4 sm:px-8 py-20 sm:py-28 overflow-hidden"
    >
      <motion.div
        variants={dropInItem}
        className="max-w-6xl mx-auto mb-8 sm:mb-10 flex items-end justify-between gap-6"
      >
        <div>
          <span className="font-varsity text-accent text-sm tracking-[0.3em] uppercase">Recent work</span>
          <h2 className="mt-2 text-4xl sm:text-5xl font-black text-cream leading-none">Featured Archive</h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <CarouselArrow dir="left" onClick={() => a("left")} />
          <CarouselArrow dir="right" onClick={() => a("right")} />
        </div>
      </motion.div>
      <div className="max-w-6xl mx-auto">
        <div
          ref={e}
          className="flex overflow-x-auto snap-x snap-mandatory gap-4 sm:gap-5 pt-4 pb-12 -mt-4 -mb-8 px-[calc((100%-82vw)/2)] sm:px-6 sm:-mx-6 sm:scroll-px-6 sm:[mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {r && <div className="w-full py-10 text-center text-cream/50 text-sm">Loading galleries…</div>}
          {!r &&
            t.map((e, t) => (
              <motion.div
                key={e.id}
                variants={dropInItem}
                className="shrink-0 w-[82vw] sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)] snap-center"
              >
                <Link
                  to={`/galleries/${e.slug}`}
                  className="relative group block overflow-hidden rounded-2xl border border-cream/10 bg-ink-soft shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-[border-color,translate,box-shadow] duration-500 hover:border-accent/70 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_rgba(0,0,0,0.55)] active:border-accent/70 active:-translate-y-1"
                  style={{
                    aspectRatio: DEFAULT_ASPECT_RATIO,
                  }}
                >
                  {e.banner_image_url || e.cover_preview_url ? (
                    <img
                      src={e.banner_image_url || e.cover_preview_url}
                      alt={e.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-[transform,filter] duration-700 ease-out grayscale-35 group-hover:grayscale-0 group-hover:scale-[1.07]"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-linear-to-br from-ink-soft to-ink" />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-70" />
                  <span className="absolute top-3.5 left-4 px-2.5 py-1 rounded-full bg-ink/60 backdrop-blur font-varsity text-sm tracking-[0.2em] text-cream">
                    {String(t + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center rounded-full bg-accent text-ink shadow-[0_0_18px_rgba(108,194,85,0.45)] scale-0 rotate-45 pointer-coarse:scale-100 pointer-coarse:rotate-0 transition-transform duration-500 group-hover:scale-100 group-hover:rotate-0">
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                    <h3 className="font-varsity text-xl sm:text-2xl font-bold text-cream transition-colors group-hover:text-accent">
                      {e.title}
                    </h3>
                    <p className="flex items-center gap-1.5 text-base text-cream/75 mt-1 tracking-wide">
                      <Camera className="w-4 h-4 text-accent" /> {e.photo_count ?? 0}
                      {" photos"}
                    </p>
                    <span className="block mt-3 h-px bg-accent origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" />
                  </div>
                </Link>
              </motion.div>
            ))}
        </div>
      </div>
      <div className="flex sm:hidden justify-center gap-5 mt-4">
        <CarouselArrow dir="left" onClick={() => a("left")} />
        <CarouselArrow dir="right" onClick={() => a("right")} />
      </div>
      <motion.div variants={dropInItem} className="max-w-6xl mx-auto mt-8 flex justify-center sm:justify-end">
        <Link
          to="/galleries"
          className="inline-flex items-center min-h-11 text-sm uppercase tracking-[0.18em] text-cream/70 hover:text-accent transition-colors"
        >
          Browse the archive →
        </Link>
      </motion.div>
    </motion.section>
  );
}
