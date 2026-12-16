const AUTH_NEXT_KEY = "auth-next";
export function safeNextPath(e) {
  return typeof e != "string" ||
    !e.startsWith("/") ||
    e.startsWith("//") ||
    e.includes("\\") ||
    /^\/(login|auth)(\/|\?|$)/.test(e)
    ? null
    : e;
}
export function loginPath(e, { signup: t = false } = {}) {
  let n = new URLSearchParams(),
    r = safeNextPath(e);
  r && n.set("next", r);
  t && n.set("mode", "signup");
  let i = n.toString();
  return i ? `/login?${i}` : "/login";
}
export function rememberNextPath(e) {
  try {
    e && sessionStorage.setItem(AUTH_NEXT_KEY, e);
  } catch {}
}
export function takeNextPath() {
  try {
    let e = safeNextPath(sessionStorage.getItem(AUTH_NEXT_KEY));
    return (sessionStorage.removeItem(AUTH_NEXT_KEY), e);
  } catch {
    return null;
  }
}
