import { Download, LoaderCircle, Share2, ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { WatermarkOverlay, resolveWatermark, shouldShowWatermark } from "../components/WatermarkOverlay.jsx";
import { getSharedGallery, requestDownload } from "../lib/api.js";
import { useCaptureGuard } from "../lib/captureGuard.js";
import { formatShortDate } from "../lib/dates.js";
import { photoAspectRatio } from "../lib/photoAspect.js";
import { saveImage } from "../lib/saveImage.js";
import { useSEO } from "../lib/useSEO.js";
function SharedGallery() {
  useSEO({
    title: "Shared Gallery",
    noindex: true,
  });
  let { token: e } = useParams(),
    [n, r] = useState(null),
    [x, S] = useState(null),
    [C, w] = useState(true),
    [T, E] = useState(""),
    [D, O] = useState(null),
    [k, A] = useState(false),
    [j, M] = useState(""),
    N = shouldShowWatermark(n) ? resolveWatermark(n) : null,
    P = useCaptureGuard(!!n?.capture_guard_enabled);
  useEffect(() => {
    let t = false;
    return (
      (async () => {
        w(true);
        E("");
        try {
          let { gallery: n, share: i } = await getSharedGallery(e);
          t || (r(n), S(i));
        } catch (e) {
          t || E(e.message || "This link is not available");
        } finally {
          t || w(false);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [e]);
  let F = x?.accessType !== "preview",
    I = async (t) => {
      A(true);
      M("");
      try {
        let { downloadUrl: n, filename: r } = await requestDownload({
          photoId: t.id,
          shareToken: e,
        });
        await saveImage(n, r || t.filename);
      } catch (e) {
        M(e.message || "Download not authorized");
      } finally {
        A(false);
      }
    };
  return (
    <section className="touch-page w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 gallery-texture text-slate-100">
      {P.obscured && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950 p-6">
          <div className="max-w-sm text-center">
            <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-white mb-1">Photos hidden</p>
            <p className="text-xs text-slate-400">{P.reason}</p>
          </div>
        </div>
      )}
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#6cc255] mb-4">
          <Share2 className="w-3.5 h-3.5" />
          {" Shared Gallery"}
          {x?.label ? ` · ${x.label}` : ""}
        </div>
        {C && (
          <div className="py-24 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
            <LoaderCircle className="w-4 h-4 animate-spin" />
            {" Loading gallery…"}
          </div>
        )}
        {!C && T && (
          <div className="py-24 text-center">
            <p className="text-red-400 text-sm">{T}</p>
          </div>
        )}
        {!C && n && (
          <>
            <div className="mb-8">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">{n.title}</h1>
              <p className="text-sm text-slate-400 max-w-xl">
                {n.description || "Shared event coverage & digital downloads."}
              </p>
              <div className="flex flex-wrap gap-3 mt-3 text-2xs text-slate-500 uppercase tracking-wider font-semibold">
                {n.gallery_type && <span>{n.gallery_type}</span>}
                {n.team_name && (
                  <span>
                    {"· "}
                    {n.team_name}
                  </span>
                )}
                {n.session_date && (
                  <span>
                    {"· "}
                    {formatShortDate(n.session_date)}
                  </span>
                )}
                <span>
                  {"· "}
                  {(n.photos || []).length}
                  {" photos"}
                </span>
                {!F && <span className="text-amber-400">· Preview only</span>}
              </div>
            </div>
            {j && (
              <div className="mb-4 text-xs text-red-400 bg-red-950/30 border border-red-900/40 rounded-lg px-3 py-2">
                {j}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {(n.photos || []).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => O(e)}
                  data-protected=""
                  className="relative group overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40 text-left cursor-pointer"
                  style={{
                    aspectRatio: photoAspectRatio(e),
                  }}
                >
                  <img
                    src={e.preview_url}
                    alt={e.filename}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                  />
                  {N && <WatermarkOverlay settings={N} />}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-3xs text-slate-400 truncate">{e.filename}</p>
                  </div>
                </button>
              ))}
            </div>
            {!n.photos?.length && (
              <div className="py-20 text-center text-slate-500 text-sm">
                No photos are available on this link.
              </div>
            )}
          </>
        )}
      </div>
      {D && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => O(null)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[90vh] bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => O(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-slate-900/80 text-slate-200 hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="relative" data-protected="">
              <img
                src={D.preview_url}
                alt={D.filename}
                className="w-full max-h-[70vh] object-contain bg-black"
              />
              {N && <WatermarkOverlay settings={N} />}
            </div>
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white">{D.filename}</p>
              {F ? (
                <button
                  type="button"
                  disabled={k}
                  onClick={() => I(D)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
                >
                  {k ? (
                    <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  Download High-Res
                </button>
              ) : (
                <span className="text-2xs text-amber-400 font-semibold">
                  Preview only, downloads not enabled
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
export default SharedGallery;
