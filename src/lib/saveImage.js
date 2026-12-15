import { API_BASE } from "./api.js";
export function downloadBlob(e, t) {
  let n = URL.createObjectURL(e),
    r = document.createElement("a");
  r.href = n;
  r.download = t || "photo";
  r.rel = "noopener";
  document.body.appendChild(r);
  r.click();
  r.remove();
  setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
function isIOS() {
  if (typeof navigator > "u") return false;
  let e = navigator.userAgent || "";
  return /iPhone|iPad|iPod/.test(e) || (/Macintosh/.test(e) && navigator.maxTouchPoints > 1);
}
function blobToFile(e, t) {
  let n = t || "photo.jpg",
    r =
      e.type && e.type.startsWith("image/")
        ? e.type
        : /\.(jpe?g)$/i.test(n)
          ? "image/jpeg"
          : /\.png$/i.test(n)
            ? "image/png"
            : "";
  return r
    ? new File([e], n, {
        type: r,
      })
    : null;
}
function canShareFile(e) {
  return (
    typeof navigator < "u" &&
    !!navigator.canShare &&
    navigator.canShare({
      files: [e],
    })
  );
}
const saveSheetListeners = new Set();
export function onSaveSheetRequest(e) {
  return (saveSheetListeners.add(e), () => saveSheetListeners.delete(e));
}
export async function shareFile(e) {
  try {
    return (
      await navigator.share({
        files: [e],
      }),
      true
    );
  } catch (e) {
    if (e?.name === "AbortError") return true;
    throw e;
  }
}
async function fetchImageBlob(e, t) {
  try {
    let t = await fetch(e, {
      credentials: "omit",
    });
    if (!t.ok) throw Error(`Download request failed (${t.status})`);
    return await t.blob();
  } catch {}
  try {
    let n = `${API_BASE}/api/downloads/proxy?url=${encodeURIComponent(e)}&filename=${encodeURIComponent(t || "photo")}`,
      r = await fetch(n);
    if (!r.ok) throw Error(`Download request failed (${r.status})`);
    return await r.blob();
  } catch {
    return null;
  }
}
export async function saveImage(e, t) {
  if (!e) return;
  let n = await fetchImageBlob(e, t);
  if (n) {
    let r = isIOS() ? blobToFile(n, t) : null;
    if (r) {
      let n = canShareFile(r);
      if (saveSheetListeners.size) {
        saveSheetListeners.forEach((i) =>
          i({
            file: r,
            filename: t,
            canShare: n,
            sourceUrl: e,
          }),
        );
        return;
      }
      if (n)
        try {
          await shareFile(r);
          return;
        } catch {}
    }
    downloadBlob(n, t);
    return;
  }
  let r = document.createElement("a");
  r.href = e;
  r.download = t || "photo";
  r.rel = "noopener";
  document.body.appendChild(r);
  r.click();
  r.remove();
}
