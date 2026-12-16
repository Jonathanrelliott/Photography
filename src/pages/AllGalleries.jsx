import { motion } from "framer-motion";
import { Mail, Search, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { GalleryBrowseCard } from "../components/GalleryBrowseCard.jsx";
import { GalleryCardSkeleton } from "../components/GallerySkeletons.jsx";
import { BackgroundWords } from "../components/home/BackgroundWords.jsx";
import { dropInItem, revealOnView, staggerContainer } from "../components/home/Hero.jsx";
import { listGalleries } from "../lib/api.js";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const v = breadcrumbJsonLd([
  {
    name: "Home",
    path: "/",
  },
  {
    name: "Galleries",
    path: "/galleries",
  },
]);
function AllGalleries() {
  useSEO({
    title: "Sports Photo Galleries — West Bend, WI",
    description:
      "Browse public sports and event photo galleries from EditGenlx, a West Bend, WI sports photographer covering Milwaukee, Waukesha, and Washington County.",
    path: "/galleries",
    jsonLd: v,
  });
  let [e, t] = useState(""),
    [n, d] = useState("All"),
    [y, b] = useState([]),
    [x, S] = useState(true),
    [C, w] = useState(""),
    T = useMemo(() => {
      let e = new Set(y.map((e) => e.gallery_type).filter(Boolean));
      return ["All", ...Array.from(e).sort()];
    }, [y]),
    E = useMemo(
      () =>
        y.filter((e) => e.featured).sort((e, t) => (e.featured_order ?? 1 / 0) - (t.featured_order ?? 1 / 0)),
      [y],
    );
  useEffect(() => {
    let e = false;
    return (
      (async () => {
        S(true);
        w("");
        try {
          let { galleries: t } = await listGalleries({
            status: "online",
          });
          e || b(t || []);
        } catch (t) {
          e || w(t.message || "Could not load galleries");
        } finally {
          e || S(false);
        }
      })(),
      () => {
        e = true;
      }
    );
  }, []);
  let D = y.filter((t) => {
    let r = (t.title || "").toLowerCase().includes(e.toLowerCase()),
      i = n === "All" || t.gallery_type === n;
    return r && i;
  });
  return (
    <section className="relative w-full min-h-screen px-4 sm:px-8 pt-28 pb-20 text-slate-100">
      <BackgroundWords text="The Archive" />
      <div className="relative">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="max-w-6xl mx-auto mb-10 sm:mb-14"
        >
          <motion.span
            variants={dropInItem}
            className="block font-varsity text-accent text-xs sm:text-sm tracking-[0.3em] uppercase"
          >
            Every game, every gallery
          </motion.span>
          <motion.h1 variants={dropInItem} className="mt-2 text-5xl sm:text-7xl text-cream leading-none">
            All Archive
          </motion.h1>
          <motion.p variants={dropInItem} className="mt-4 text-cream/70 max-w-xl">
            Complete event collections, team coverages, and high-action sports albums shot around West Bend,
            WI and within 50 miles.
          </motion.p>
          <motion.div
            variants={dropInItem}
            className="mt-8 flex items-start gap-3 p-4 sm:p-5 bg-slate-900/50 border border-cream/10 rounded-2xl backdrop-blur-sm max-w-3xl"
          >
            <span className="shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
              <Mail className="w-4 h-4 text-accent" />
            </span>
            <p className="text-sm text-cream/70">
              <span className="text-cream font-semibold">Looking for your own gallery?</span>
              {" Check your inbox for an email from "}
              <span className="text-accent">no-reply@editgenlx.com</span>
              {" with your private link and PIN. Just click through and your photos unlock automatically."}
            </p>
          </motion.div>
        </motion.div>
        {!x && E.length > 0 && (
          <motion.div variants={staggerContainer} {...revealOnView} className="max-w-6xl mx-auto mb-16">
            <motion.h2
              variants={dropInItem}
              className="flex items-center gap-2 text-2xl sm:text-3xl text-cream mb-5"
            >
              <Star className="w-5 h-5 text-accent fill-current" />
              {" Featured"}
            </motion.h2>
            <div
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-2 scroll-px-4 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:mx-0 lg:px-0 lg:pb-0"
              style={{
                scrollbarWidth: "none",
              }}
            >
              {E.map((e) => (
                <motion.div
                  key={e.id}
                  variants={dropInItem}
                  className="shrink-0 w-[86%] sm:w-[calc(50%-0.5rem)] lg:w-auto snap-start"
                >
                  <GalleryBrowseCard item={e} featured />
                </motion.div>
              ))}
            </div>
            {E.length > 1 && <p className="lg:hidden mt-2 text-sm text-cream/45">Swipe for more →</p>}
          </motion.div>
        )}
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
          <div className="w-full lg:w-80 relative">
            <Search className="w-4 h-4 text-cream/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search galleries..."
              aria-label="Search galleries"
              value={e}
              onChange={(e) => t(e.target.value)}
              className="w-full min-h-12 pl-11 pr-4 py-3 bg-slate-900/60 border border-cream/10 rounded-full text-base sm:text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(108,194,85,0.15)] transition-[border-color,box-shadow]"
            />
          </div>
          <div
            className="-mx-4 px-4 overflow-x-auto lg:mx-0 lg:px-0 lg:overflow-visible"
            style={{
              scrollbarWidth: "none",
            }}
          >
            <div className="flex items-center gap-2 w-max lg:w-auto lg:flex-wrap lg:gap-1.5 lg:p-1.5 lg:rounded-full lg:border lg:border-cream/10 lg:bg-slate-900/40">
              {T.map((e) => {
                let t = n === e;
                return (
                  <button
                    key={e}
                    onClick={() => d(e)}
                    aria-pressed={t}
                    className={`relative shrink-0 px-4 min-h-11 pointer-fine:min-h-0 lg:py-2 rounded-full touch-manipulation text-sm lg:text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer border lg:border-0 ${t ? "text-ink border-transparent" : "text-cream/70 border-cream/15 bg-slate-900/40 lg:bg-transparent hover:text-accent"}`}
                  >
                    {t && (
                      <motion.span
                        layoutId="gallery-category-pill"
                        className="absolute inset-0 rounded-full bg-accent shadow-[0_0_18px_rgba(108,194,85,0.4)]"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    <span className="relative">{e}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {!x && !C && (
          <p className="max-w-6xl mx-auto text-sm sm:text-xs uppercase tracking-[0.2em] text-cream/50 mb-5">
            {D.length} {D.length === 1 ? "gallery" : "galleries"}
          </p>
        )}
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
          {x && (
            <>
              <span className="sr-only" role="status">
                Loading galleries…
              </span>
              {Array.from(
                {
                  length: 6,
                },
                (e, t) => (
                  <GalleryCardSkeleton key={t} delay={t * 120} />
                ),
              )}
            </>
          )}
          {!x && C && (
            <div className="col-span-full py-20 text-center">
              <p className="text-red-400 text-sm">{C}</p>
              <p className="text-slate-500 text-xs mt-2">
                Make sure the API is running (`npm run dev:full`).
              </p>
            </div>
          )}
          {!x &&
            !C &&
            D.length > 0 &&
            D.map((e, t) => (
              <motion.div
                key={`${n}:${e.id}`}
                initial={{
                  opacity: 0,
                  y: -40,
                  rotate: -2,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotate: 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 120,
                  damping: 15,
                  delay: Math.min(t, 8) * 0.05,
                }}
              >
                <GalleryBrowseCard item={e} />
              </motion.div>
            ))}
          {!x && !C && D.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <p className="text-cream/60 text-sm">No galleries found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
export default AllGalleries;
