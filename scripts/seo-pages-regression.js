import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { HREFLANG_CLUSTER, INTERNAL_LINKS, PAGES, SITE } from "./seo-pages.mjs";

// Per-route prerender data: every public page has a unique, descriptive
// title/description, an H1, extractable sections and honest positioning.
const expectedPaths = [
  "/converter", "/validate", "/pricing", "/readiness", "/bulk",
  "/about", "/contact", "/use-cases", "/compare", "/changelog",
  "/privacy", "/terms", "/security", "/fr", "/nl",
];
assert.deepEqual(PAGES.map((p) => p.path).sort(), [...expectedPaths].sort(), "prerendered page set changed");
assert.equal(new Set(PAGES.map((p) => p.title)).size, PAGES.length, "page titles must be unique");
assert.equal(new Set(PAGES.map((p) => p.description)).size, PAGES.length, "meta descriptions must be unique");
for (const page of PAGES) {
  assert.ok(page.title.length >= 25 && page.title.length <= 75, `${page.path} title length: ${page.title}`);
  assert.ok(page.description.length >= 90 && page.description.length <= 200, `${page.path} description length`);
  assert.ok(page.h1.length > 5, `${page.path} needs an H1`);
  assert.ok(page.sections.length >= 2, `${page.path} needs extractable sections`);
  const text = JSON.stringify(page);
  assert.ok(!/certified Access Point(?!.*not)/.test(text.replaceAll("not a certified Access Point", "")), `${page.path} must not claim Access Point status`);
}
// No personal names in public SEO material.
const allCopy = JSON.stringify(PAGES) + readFileSync("src/lib/content-copy.ts", "utf8");
for (const codes of [[86,101,101,114,101,115,104],[82,97,107,115,104,105,116,104,97]]) {
  const name = String.fromCharCode(...codes);
  assert.ok(!allCopy.includes(name), "public copy must not contain personal names");
}

// FR/NL landing pages form the hreflang cluster with the homepage.
assert.deepEqual(
  HREFLANG_CLUSTER.map((c) => [c.lang, c.path]),
  [["en-BE", "/"], ["fr-BE", "/fr"], ["nl-BE", "/nl"], ["x-default", "/"]],
);
const indexHtml = readFileSync("index.html", "utf8");
for (const { lang, path } of HREFLANG_CLUSTER) {
  assert.ok(
    indexHtml.includes(`hreflang="${lang}" href="${SITE}${path}"`),
    `homepage missing hreflang ${lang}`,
  );
}

// Internal linking: every public page is linked from the prerender footer
// data and from the app footer.
const linked = new Set(INTERNAL_LINKS.map(([path]) => path));
for (const path of ["/", ...expectedPaths]) assert.ok(linked.has(path), `internal links missing ${path}`);
const shell = readFileSync("src/components/shell.tsx", "utf8");
for (const path of ["/converter", "/validate", "/readiness", "/bulk", "/pricing", "/use-cases", "/compare", "/about", "/contact", "/changelog", "/privacy", "/terms", "/security", "/fr", "/nl"]) {
  assert.ok(shell.includes(`to="${path}"`) || shell.includes(`href="${path}"`), `app footer missing link ${path}`);
}
// Command Center stays hidden behind its flag.
assert.ok(
  readFileSync("src/lib/feature-flags.ts", "utf8").includes("SHOW_COMMAND_CENTER: boolean = false"),
  "Command Center flag must stay false",
);

// Sitemap and llms.txt cover every public page, with hreflang alternates.
const sitemap = readFileSync("public/sitemap.xml", "utf8");
for (const path of ["/", ...expectedPaths]) {
  assert.ok(sitemap.includes(`<loc>${SITE}${path}</loc>`), `sitemap missing ${path}`);
}
for (const { lang } of HREFLANG_CLUSTER) {
  assert.ok(sitemap.includes(`hreflang="${lang}"`), `sitemap missing hreflang ${lang}`);
}
const llms = readFileSync("public/llms.txt", "utf8");
for (const path of expectedPaths) {
  assert.ok(llms.includes(`${SITE}${path}`), `llms.txt missing ${path}`);
}

// Vercel: public routes are static prerender files, never rewritten to the
// shell; only app-only routes rewrite; hashed assets cache immutably.
const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
const rewriteSources = vercel.rewrites.map((r) => r.source).join(" ");
for (const path of expectedPaths) {
  assert.ok(!rewriteSources.includes(path.slice(1)), `vercel rewrite must not shadow prerendered ${path}`);
}
assert.ok(rewriteSources.includes("dashboard"), "app routes still rewrite to the shell");
assert.ok(
  JSON.stringify(vercel.headers).includes("max-age=31536000, immutable"),
  "hashed assets must cache immutably",
);

// English content-page headings match between prerender data and React copy.
const contentCopy = readFileSync("src/lib/content-copy.ts", "utf8");
for (const page of PAGES.filter((p) => ["about", "contact", "use-cases", "compare", "changelog"].includes(p.path.slice(1)))) {
  for (const [heading] of page.sections) {
    assert.ok(contentCopy.includes(heading), `content-copy missing heading: ${heading}`);
  }
}

// When a build exists, verify the generated files themselves.
if (existsSync("dist/index.html")) {
  for (const page of PAGES) {
    const file = `dist${page.path}/index.html`;
    assert.ok(existsSync(file), `prerender missing ${file} — run npm run build`);
    const html = readFileSync(file, "utf8");
    assert.ok(html.includes(`<title>${page.title}</title>`), `${file} title mismatch`);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}${page.path}" />`), `${file} canonical mismatch`);
    assert.ok(html.includes(`<html lang="${page.lang}">`), `${file} lang mismatch`);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, `${file} must have exactly one H1`);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const types = ld["@graph"].map((n) => n["@type"]);
    assert.ok(types.includes("WebPage") && types.includes("BreadcrumbList"), `${file} schema missing WebPage/BreadcrumbList`);
    if (page.faq?.length) {
      assert.ok(types.includes("FAQPage"), `${file} schema missing FAQPage`);
      for (const [q, a] of page.faq) {
        assert.ok(html.includes(q) && html.includes(a), `${file} FAQ schema must match visible FAQ`);
      }
    }
    if (page.hreflangCluster) {
      for (const { lang } of HREFLANG_CLUSTER) {
        assert.ok(html.includes(`hreflang="${lang}"`), `${file} missing hreflang ${lang}`);
      }
    }
  }
  const notFound = readFileSync("dist/404.html", "utf8");
  assert.ok(notFound.includes('name="robots" content="noindex, follow"'), "404.html must be noindex");
  assert.ok(notFound.includes("Page not found"), "404.html needs a clear heading");
}

console.log(
  "SEO pages regression passed: 15 prerendered routes with unique titles/descriptions, hreflang cluster, internal linking, sitemap/llms coverage, static-file routing, hidden Command Center.",
);
