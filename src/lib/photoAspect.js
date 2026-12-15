const ASPECT_RATIOS = {
  landscape: "4 / 3",
  portrait: "3 / 4",
};
export function photoOrientation(e) {
  let t = Number(e?.width),
    n = Number(e?.height);
  return !Number.isFinite(t) || !Number.isFinite(n) || t <= 0 || n <= 0
    ? "landscape"
    : n > t
      ? "portrait"
      : "landscape";
}
export function photoAspectRatio(e) {
  return ASPECT_RATIOS[photoOrientation(e)];
}
export const DEFAULT_ASPECT_RATIO = ASPECT_RATIOS.landscape;
export function photoAspectString(e) {
  let t = Number(e?.width),
    n = Number(e?.height);
  return !Number.isFinite(t) || !Number.isFinite(n) || t <= 0 || n <= 0 ? null : `${t} / ${n}`;
}
