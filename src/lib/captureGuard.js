import { useEffect, useRef, useState } from "react";
function a(e) {
  let t = e.key || "",
    n = e.code || "";
  if (["PrintScreen", "Print", "Snapshot"].includes(t) || n === "PrintScreen" || e.keyCode === 44)
    return true;
  let r = t.length === 1 ? t.toLowerCase() : t;
  return !!(
    (e.metaKey && e.shiftKey && r === "s") ||
    (e.metaKey && r === "g") ||
    (e.metaKey && e.altKey && r === "r") ||
    (e.metaKey && e.shiftKey && ["3", "4", "5", "6"].includes(t)) ||
    (e.ctrlKey && e.shiftKey && ["s", "x", "p"].includes(r))
  );
}
function o(e) {
  let t = (e.key || "").toLowerCase(),
    n = e.ctrlKey || e.metaKey;
  return !!(
    (n && ["s", "p", "u"].includes(t)) ||
    t === "f12" ||
    (n && e.shiftKey && ["i", "j", "c"].includes(t))
  );
}
async function s() {
  try {
    await navigator.clipboard.writeText("");
  } catch {}
}
const c = 1500;
export function useCaptureGuard(e) {
  let [n, l] = useState(false),
    [f, p] = useState(""),
    m = useRef(0),
    h = () => {
      if (!e || typeof window > "u") return;
      let t,
        n = () => {
          clearTimeout(t);
          let e = m.current - Date.now();
          if (e > 0) {
            t = setTimeout(n, e);
            return;
          }
          !document.hasFocus() || document.visibilityState === "hidden" || l(false);
        },
        r = (e, r, i) => {
          let a = r === undefined ? 0 : r,
            o = i !== undefined && i;
          p(e);
          l(true);
          a && (m.current = Math.max(m.current, Date.now() + a));
          o && (clearTimeout(t), (t = setTimeout(n, Math.max(a, 1) + 50)));
        },
        i = (e) => {
          if (a(e)) {
            r("Photos are hidden while a screenshot shortcut is active.", c, true);
            e.preventDefault();
            s();
            return;
          }
          o(e) && (e.preventDefault(), r("Saving and printing are disabled in this gallery.", c, true));
        },
        f = (e) => {
          (e.key === "Meta" || e.key === "OS" || e.metaKey) &&
            r("Photos are hidden while a system shortcut is active.", c, true);
        },
        h = (e) => {
          (e.key === "Meta" || e.key === "OS" || e.key === "Shift") && n();
        },
        g = d,
        _ = () => r("Photos are hidden while this window is in the background."),
        v = () => n(),
        y = () => {
          document.visibilityState === "hidden"
            ? r("Photos are hidden while this tab is in the background.")
            : n();
        },
        b = (e) => {
          e.target?.closest?.("[data-protected]") &&
            (e.preventDefault(), r("Right-click is disabled on these photos.", 1200, true));
        },
        x = u;
      window.addEventListener("keydown", i, true);
      window.addEventListener("keydown", f, true);
      window.addEventListener("keyup", g, true);
      window.addEventListener("keyup", h, true);
      window.addEventListener("blur", _);
      window.addEventListener("focus", v);
      document.addEventListener("visibilitychange", y);
      document.addEventListener("contextmenu", b);
      document.addEventListener("dragstart", x);
      let S = document.createElement("style");
      return (
        S.setAttribute("data-capture-guard", ""),
        (S.textContent =
          '\n            @media print {\n                body { display: none !important; }\n                html::after {\n                    content: "Printing is disabled for this gallery.";\n                    display: block; padding: 2rem; font: 16px system-ui, sans-serif;\n                }\n            }\n            [data-protected] img {\n                -webkit-user-select: none; user-select: none;\n                -webkit-touch-callout: none;\n                -webkit-user-drag: none;\n            }\n        '),
        document.head.appendChild(S),
        () => {
          clearTimeout(t);
          window.removeEventListener("keydown", i, true);
          window.removeEventListener("keydown", f, true);
          window.removeEventListener("keyup", g, true);
          window.removeEventListener("keyup", h, true);
          window.removeEventListener("blur", _);
          window.removeEventListener("focus", v);
          document.removeEventListener("visibilitychange", y);
          document.removeEventListener("contextmenu", b);
          document.removeEventListener("dragstart", x);
          S.remove();
        }
      );
    },
    g = [e];
  useEffect(h, g);
  let _ = e && n;
  return {
    obscured: _,
    reason: f,
  };
}
function u(e) {
  e.target?.closest?.("[data-protected]") && e.preventDefault();
}
function d(e) {
  a(e) && s();
}
