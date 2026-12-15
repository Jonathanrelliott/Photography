function emailLocalPart(e) {
  return String(e || "").split("@")[0];
}
function cleanName(e) {
  let t = String(e || "").trim();
  return t ? (t.includes("@") ? emailLocalPart(t) : t) : "";
}
export function getDisplayName(e, t, n = "there") {
  return (
    cleanName(e?.username) ||
    cleanName(e?.full_name) ||
    cleanName(t?.user_metadata?.username) ||
    cleanName(t?.user_metadata?.full_name) ||
    emailLocalPart(t?.email) ||
    n
  );
}
export function clientLabel({ username: e, full_name: t, email: n } = {}, r = "a client") {
  return cleanName(e) || cleanName(t) || emailLocalPart(n) || r;
}
export function initialOf(e) {
  return (
    String(e || "")
      .trim()
      .charAt(0)
      .toUpperCase() || "?"
  );
}
