import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  BUSINESS_NAME,
  SERVICES,
  SERVICE_CITIES,
  SERVICE_COUNTIES,
  SITE_URL,
  SPORTS,
  areaLandingPage,
  faqSchema,
  serviceLandingPage,
  servicesHubPage,
  sportLandingPage,
  sportsHubPage,
} from "../src/lib/localSeo.js";

/**
 * Writes one static HTML file per landing page at build time, so a crawler that
 * doesn't run scripts gets that page's own title, description and text instead of
 * the home page's. Files are `<path>.html` because Cloudflare Pages would redirect
 * a `<path>/index.html` to a trailing slash. The app still takes over once it loads.
 *
 * public/sitemap.xml is a checked-in file: update it when adding a landing page.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

function renderLinks(links) {
  if (!links?.length) return '';
  const items = links
    .map((l) => `      <li><a href="${esc(l.path)}">${esc(l.label)}</a>${l.note ? ` — ${esc(l.note)}` : ''}</li>`)
    .join('\n');
  return `    <ul>\n${items}\n    </ul>\n`;
}

function renderSection(section) {
  const paragraphs = (section.paragraphs || []).map((p) => `    <p>${esc(p)}</p>`).join('\n');
  const bullets = section.bullets?.length
    ? `    <ul>\n${section.bullets.map((b) => `      <li>${esc(b)}</li>`).join('\n')}\n    </ul>\n`
    : '';
  return `    <h2>${esc(section.heading)}</h2>\n${paragraphs}\n${bullets}${renderLinks(section.links)}`;
}

function renderBody(page) {
  const faqs = page.faqs.length
    ? `    <h2>Common questions</h2>\n${page.faqs
        .map((f) => `    <h3>${esc(f.q)}</h3>\n    <p>${esc(f.a)}</p>`)
        .join('\n')}\n`
    : '';

  return `<noscript>
    <div class="nojs-home">
      <a class="nojs-brand" href="/">
        <img src="/logo.png" alt="EditGenlx logo" width="36" height="36" />
        <span>Edit<b>Genlx</b></span>
      </a>
      <p class="nojs-eyebrow">${esc(page.eyebrow)}</p>
      <h1>${esc(page.h1)}</h1>
      <p class="nojs-lede">${esc(page.lede)}</p>
${page.intro.map((p) => `      <p>${esc(p)}</p>`).join('\n')}
${page.sections.map(renderSection).join('\n')}
${faqs}      <p class="nojs-links">
        <a href="/booking">Book a session</a> ·
        <a href="/galleries">Browse galleries</a> ·
        <a href="/sports">Sports covered</a> ·
        <a href="/services">Services</a> ·
        <a href="/service-area">Service area</a> ·
        <a href="/faq">FAQ</a>
      </p>
    </div>
</noscript>`;
}

// Function replacements, so a "$50" in the copy is never read as a regex group.
function replaceOrThrow(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`seo-build: could not find ${label} in the built index.html`);
  }
  return html.replace(pattern, () => replacement);
}

function renderPage(shell, page) {
  const fullTitle = `${page.title} | ${BUSINESS_NAME}`;
  const canonical = `${SITE_URL}${page.path}`;
  let html = shell;

  html = replaceOrThrow(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(fullTitle)}</title>`, '<title>');
  html = replaceOrThrow(
    html,
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${esc(page.description)}" />`,
    'the description meta tag'
  );
  html = replaceOrThrow(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    'the canonical link'
  );

  // Social cards: same copy as the page itself, so a shared link previews as
  // the page it points at rather than as the home page.
  for (const [attr, key, value] of [
    ['property', 'og:title', fullTitle],
    ['property', 'og:description', page.description],
    ['property', 'og:url', canonical],
    ['name', 'twitter:title', fullTitle],
    ['name', 'twitter:description', page.description],
  ]) {
    html = replaceOrThrow(
      html,
      new RegExp(`<meta ${attr}="${key}" content="[^"]*" \\/>`),
      `<meta ${attr}="${key}" content="${esc(value)}" />`,
      `the ${key} meta tag`
    );
  }

  // `data-prerender` is the marker src/lib/useSEO.js uses to drop these once the
  // SPA mounts, so the page never carries two copies of the same schema.
  const blocks = [...page.jsonLd, ...(page.faqs.length ? [faqSchema(page.faqs)] : [])]
    .map((block) => `    <script type="application/ld+json" data-prerender>${JSON.stringify(block)}</script>`)
    .join('\n');
  html = html.replace('</head>', () => `${blocks}\n  </head>`);

  // Anchored to its own line: the comment above the block also mentions <noscript>.
  html = replaceOrThrow(html, /^[ \t]*<noscript>[ \t]*\r?$[\s\S]*?<\/noscript>/m, renderBody(page), 'the <noscript> block');

  return html;
}

export function landingPages() {
  return [
    ...[...SERVICE_CITIES, ...SERVICE_COUNTIES].map(areaLandingPage),
    sportsHubPage(),
    ...SPORTS.map(sportLandingPage),
    servicesHubPage(),
    ...SERVICES.map(serviceLandingPage),
  ];
}

export default function seoBuildPlugin() {
  let outDir;
  return {
    name: "editgenlx:seo-build",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const shell = readFileSync(resolve(outDir, "index.html"), "utf8");
      const pages = landingPages();
      for (const page of pages) {
        const target = resolve(outDir, `${page.path.replace(/^\//, "")}.html`);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, renderPage(shell, page));
      }
      this.info(`prerendered ${pages.length} landing pages`);
    },
  };
}
