import { Download, ImageDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import { downloadBlob, onSaveSheetRequest, shareFile } from "../lib/saveImage.js";
export function SaveImageSheet() {
  let [t, n] = useState(null),
    [r, i] = useState(""),
    a = () =>
      onSaveSheetRequest((e) => {
        let { file: t, filename: r, canShare: a, sourceUrl: o } = e;
        i("");
        n({
          file: t,
          filename: r,
          canShare: a,
          sourceUrl: o,
          imageSrc: o || null,
          previewUrl: URL.createObjectURL(t),
        });
      }),
    o = [];
  useEffect(a, o);
  let s = t?.previewUrl;
  // Free the preview image once it is dismissed or replaced.
  useEffect(() => {
    if (!s) return;
    return () => URL.revokeObjectURL(s);
  }, [s]);
  if (!t) return null;
  let u = () => n(null);
  let d = u,
    f = async () => {
      try {
        await shareFile(t.file);
        d();
      } catch (e) {
        i(e?.message || "Could not open the share menu — press and hold the photo instead.");
      }
    };
  let p = f,
    m = () => {
      downloadBlob(t.file, t.filename);
      d();
    };
  let h = m;
  let b = t.imageSrc || t.previewUrl,
    x = () => {
      t.imageSrc && n(yf);
    };
  let C = r && <p className="mt-3 text-sm text-red-300">{r}</p>;
  let w = t.canShare && (
    <button
      type="button"
      onClick={p}
      className="mt-4 w-full min-h-13 inline-flex items-center justify-center gap-2 rounded-md bg-accent text-ink font-bold uppercase tracking-[0.14em] text-sm shadow-[0_0_24px_rgba(108,194,85,0.4)] cursor-pointer"
    >
      <ImageDown className="w-5 h-5" />
      {" Save to Photos"}
    </button>
  );
  return (
    <div
      className="fixed inset-0 z-70 flex items-end justify-center bg-black/80 backdrop-blur-sm"
      onClick={d}
      role="dialog"
      aria-modal="true"
      aria-label="Save your photo"
    >
      <div
        className="w-full max-w-md max-h-full overflow-y-auto rounded-t-2xl border border-cream/10 bg-ink-soft p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
        onClick={bf}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-varsity text-lg text-cream leading-tight">Your photo is ready</p>
            <p className="mt-1 text-sm text-cream/60">
              {t.canShare ? (
                <>
                  {"Tap "}
                  <span className="text-cream">Save to Photos</span>
                  {", then "}
                  <span className="text-cream">Save Image</span>
                  {" — or press and hold the photo."}
                </>
              ) : (
                <>
                  {"Press and hold the photo, then tap "}
                  <span className="text-cream">Save to Photos</span>.
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={d}
            aria-label="Close"
            className="-mt-1 -mr-1 w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-cream/60 hover:text-cream cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <img
          src={b}
          onError={x}
          alt="Your full-resolution photo"
          className="mt-4 w-full max-h-[50svh] object-contain rounded-md border border-cream/10 bg-ink [-webkit-touch-callout:default] select-auto"
        />
        {C}
        {w}
        <button
          type="button"
          onClick={h}
          className="mt-2 w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-md text-cream/70 text-sm hover:text-cream cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {" Save to Files instead"}
        </button>
      </div>
    </div>
  );
}
function yf(e) {
  return (
    e && {
      ...e,
      imageSrc: null,
    }
  );
}
function bf(e) {
  return e.stopPropagation();
}
