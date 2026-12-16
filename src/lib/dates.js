const e = /^(\d{4})-(\d{2})-(\d{2})$/;
function parseDate(t) {
  if (t instanceof Date) return t;
  if (typeof t == "string") {
    let n = t.match(e);
    if (n) return new Date(Number(n[1]), Number(n[2]) - 1, Number(n[3]));
  }
  return new Date(t);
}
export function toDateInputValue(e) {
  let n = e instanceof Date ? e : parseDate(e);
  if (Number.isNaN(n.getTime())) return "";
  let r = String(n.getMonth() + 1).padStart(2, "0"),
    i = String(n.getDate()).padStart(2, "0");
  return `${n.getFullYear()}-${r}-${i}`;
}
export function formatDate(
  e,
  n = {
    month: "short",
    day: "numeric",
    year: "numeric",
  },
  r = "—",
) {
  if (!e) return r;
  let i = parseDate(e);
  return Number.isNaN(i.getTime()) ? (typeof e == "string" ? e : r) : i.toLocaleDateString("en-US", n);
}
export function formatLongDate(e, t = "") {
  return e
    ? formatDate(
        e,
        {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        },
        t,
      )
    : t;
}
export function formatTime(e, n = "") {
  if (!e) return n;
  let r = parseDate(e);
  return Number.isNaN(r.getTime())
    ? n
    : r.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
}
export function formatTimeOfDay(e, t = "") {
  let n = /^(\d{1,2}):(\d{2})/.exec(String(e || ""));
  if (!n) return t;
  let r = Number(n[1]);
  return r > 23 ? t : `${r % 12 || 12}:${n[2]} ${r < 12 ? "AM" : "PM"}`;
}
export function formatShortDate(e, n = "—") {
  if (!e) return n;
  let r = parseDate(e);
  return Number.isNaN(r.getTime()) ? n : r.toLocaleDateString();
}
