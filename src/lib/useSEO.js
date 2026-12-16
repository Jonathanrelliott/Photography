import { useEffect } from "react";
import { BUSINESS_NAME, SITE_URL } from "./localSeo.js";
function setMeta(e, t, n) {
  if (!n) return;
  let r = document.head.querySelector(`meta[${e}="${t}"]`);
  r || ((r = document.createElement("meta")), r.setAttribute(e, t), document.head.appendChild(r));
  r.setAttribute("content", n);
}
function setLink(e, t) {
  let n = document.head.querySelector(`link[rel="${e}"]`);
  if (!t) {
    n && n.remove();
    return;
  }
  n || ((n = document.createElement("link")), n.setAttribute("rel", e), document.head.appendChild(n));
  n.setAttribute("href", t);
}
export function useSEO(e) {
  let { title: n, description: r, path: i, noindex: a, jsonLd: o } = e,
    s = a !== undefined && a,
    c = o === undefined ? null : o,
    l = () => {
      let e = document.title,
        t = n ? `${n} | ${BUSINESS_NAME}` : document.title;
      document.title = t;
      r &&
        (setMeta("name", "description", r),
        setMeta("property", "og:description", r),
        setMeta("name", "twitter:description", r));
      setMeta("property", "og:title", t);
      setMeta("name", "twitter:title", t);
      let a = i ? `${SITE_URL}${i}` : null;
      a && (setLink("canonical", a), setMeta("property", "og:url", a));
      setMeta("name", "robots", s ? "noindex, nofollow" : "index, follow");
      document.head.querySelectorAll('script[type="application/ld+json"][data-prerender]').forEach(Bf);
      let o = (c ? (Array.isArray(c) ? c : [c]) : []).map(addJsonLd);
      return () => {
        document.title = e;
        o.forEach(Rf);
      };
    },
    u = [n, r, i, s, c];
  useEffect(l, u);
}
function Rf(e) {
  return e.remove();
}
function addJsonLd(e) {
  let t = document.createElement("script");
  return ((t.type = "application/ld+json"), (t.text = JSON.stringify(e)), document.head.appendChild(t), t);
}
function Bf(e) {
  return e.remove();
}
export function breadcrumbJsonLd(e) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: e.map(({ name: e, path: t }, n) => ({
      "@type": "ListItem",
      position: n + 1,
      name: e,
      item: `${SITE_URL}${t}`,
    })),
  };
}
