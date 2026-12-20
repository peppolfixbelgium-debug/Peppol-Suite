import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const i18n = readFileSync("src/lib/peppol/i18n.ts", "utf8");
const robots = readFileSync("public/robots.txt", "utf8");
const sitemap = readFileSync("public/sitemap.xml", "utf8");
const llms = readFileSync("public/llms.txt", "utf8");
const site = "https://peppol-suite.vercel.app";

// Head tags: canonical, Open Graph, Twitter.
for (const signal of [
  `<link rel="canonical" href="${site}/" />`,
  'property="og:type" content="website"',
  'property="og:title"',
  'property="og:description"',
  `property="og:url" content="${site}/"`,
  `property="og:image" content="${site}/og.jpg"`,
  'name="twitter:card" content="summary_large_image"',
  'name="twitter:title"',
  'name="twitter:description"',
  `name="twitter:image" content="${site}/og.jpg"`,
  'name="robots" content="index, follow',
]) {
  assert.ok(html.includes(signal), `index.html missing head signal: ${signal}`);
}
assert.match(html, /<title>Peppol Suite — [^<]+<\/title>/, "title must describe the product");

// Prerendered homepage copy must match the client app's English copy exactly
// for the hero and FAQ, so crawlers and visitors see the same words.
const copyKeys = [
  "hero_kicker", "hero_title", "hero_sub", "privacy_chip",
  "honest_title", "honest_is", "honest_isnot",
  "how_1_t", "how_1", "how_2_t", "how_2", "how_3_t", "how_3",
  "mandate_title", "mandate_body", "pricing_title", "pricing_sub",
  "faq_title", "faq_1_q", "faq_1_a", "faq_2_q", "faq_2_a",
  "faq_3_q", "faq_3_a", "faq_4_q", "faq_4_a",
];
const enBlock = i18n.slice(i18n.indexOf("en: {"), i18n.indexOf("fr: {"));
for (const key of copyKeys) {
  const match = enBlock.match(new RegExp(`${key}:\\s*(?:"([^"]*)"|'([^']*)')`));
  assert.ok(match, `i18n en copy missing key: ${key}`);
  const value = match[1] ?? match[2];
  assert.ok(html.includes(value), `prerendered homepage missing exact copy for ${key}: ${value}`);
}

// Prerendered pricing must carry the real tiers and prices.
for (const signal of ["Free — €0", "Pro — €14.9 / month or €149 / year", "Business — €44.9 / month or €449 / year", "5 conversions / month", "100 conversions / month", "1000 conversions / month"]) {
  assert.ok(html.includes(signal), `prerendered pricing missing: ${signal}`);
}

// JSON-LD parses and its FAQ matches the visible FAQ word for word.
const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(ldMatch, "JSON-LD block missing");
const graph = JSON.parse(ldMatch[1])["@graph"];
const types = graph.map((node) => node["@type"]);
for (const type of ["WebSite", "SoftwareApplication", "FAQPage"]) {
  assert.ok(types.includes(type), `JSON-LD missing @type ${type}`);
}
const faq = graph.find((node) => node["@type"] === "FAQPage");
assert.equal(faq.mainEntity.length, 4, "FAQPage schema must list all four visible questions");
for (const entity of faq.mainEntity) {
  assert.ok(html.includes(entity.name), `FAQ schema question not visible on page: ${entity.name}`);
  assert.ok(html.includes(entity.acceptedAnswer.text), `FAQ schema answer not visible on page: ${entity.acceptedAnswer.text}`);
}
const app = graph.find((node) => node["@type"] === "SoftwareApplication");
assert.deepEqual(
  app.offers.map((offer) => [offer.name, offer.price, offer.priceCurrency]),
  [["Free", "0", "EUR"], ["Pro", "14.90", "EUR"], ["Business", "44.90", "EUR"]],
  "SoftwareApplication offers must match real pricing",
);

// robots.txt explicitly allows AI crawlers and points at the sitemap.
for (const bot of ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"]) {
  assert.match(robots, new RegExp(`User-agent: ${bot}\\nAllow: /`), `robots.txt must explicitly allow ${bot}`);
}
assert.ok(robots.includes(`Sitemap: ${site}/sitemap.xml`), "robots.txt must reference the sitemap");
assert.ok(!/^Disallow:/m.test(robots), "robots.txt must not disallow public crawling");

// Sitemap lists the public pages on the canonical host.
for (const path of ["/", "/converter", "/validate", "/pricing", "/readiness", "/bulk", "/privacy", "/terms", "/security"]) {
  assert.ok(sitemap.includes(`<loc>${site}${path}</loc>`), `sitemap missing ${path}`);
}

// llms.txt summarizes the product honestly, including the Access Point limit.
for (const signal of ["# Peppol Suite", "not a certified Access Point", "€14.90/month", "€44.90/month", "Do you send invoices on Peppol?", `${site}/converter`, `${site}/pricing`]) {
  assert.ok(llms.includes(signal), `llms.txt missing: ${signal}`);
}

console.log("SEO/AEO/GEO regression passed: head tags, prerendered hero/pricing/FAQ matching client copy, FAQPage schema, AI-crawler robots, sitemap and llms.txt.");
