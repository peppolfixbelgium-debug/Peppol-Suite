// Build-time prerender for public routes. Runs after `vite build`:
// reads dist/index.html (the built shell with hashed assets and the
// prerendered homepage) and writes dist/<route>/index.html for every page
// in scripts/seo-pages.mjs, each with its own title, meta description,
// canonical, Open Graph/Twitter tags, hreflang (locale cluster), JSON-LD
// (WebPage + BreadcrumbList + FAQPage where a visible FAQ exists) and
// extractable body content inside #root that React replaces on mount.
// Also writes dist/404.html (noindex) so unknown URLs get a real 404
// instead of the SPA shell. Vercel serves these static files before
// rewrites, so crawlers and AI answer engines see per-route content
// without executing JavaScript.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { HREFLANG_CLUSTER, INTERNAL_LINKS, PAGES, SITE } from "./seo-pages.mjs";

const dist = "dist";
const shell = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function hreflangTags() {
  return HREFLANG_CLUSTER.map(
    ({ lang, path }) => `    <link rel="alternate" hreflang="${lang}" href="${SITE}${path === "/" ? "/" : path}" />`,
  ).join("\n");
}

function jsonLd(page) {
  const url = `${SITE}${page.path}`;
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      inLanguage: page.lang,
      isPartOf: { "@id": `${SITE}/#website` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Peppol Suite", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: page.breadcrumb, item: url },
      ],
    },
  ];
  if (page.offers) {
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${SITE}/#app`,
      name: "Peppol Suite",
      url: `${SITE}/`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web browser",
      description:
        "Single conversions run entirely in your browser. You get a UBL 2.1 file ready for your Peppol Access Point. We are not a certified Access Point and we do not send invoices on the Peppol network.",
      offers: [
        { "@type": "Offer", name: "Free", price: "0", priceCurrency: "EUR", description: "5 document units/month. Browser-side PDF conversion, basic EN16931 validation, XML download." },
        { "@type": "Offer", name: "Pro", price: "14.90", priceCurrency: "EUR", description: "100 document units/month and 500 bulk document units/month, or €149/year. Bulk ZIP conversion, conversion history, full validation workflow." },
        { "@type": "Offer", name: "Business", price: "44.90", priceCurrency: "EUR", description: "1,000 document units/month and 10,000 bulk document units/month, or €449/year. Bulk ZIP conversion, conversion history, API access." },
      ],
    });
  }
  if (page.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: page.faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function bodyHtml(page) {
  const sections = page.sections
    .map(
      ([heading, paragraphs]) =>
        `        <section>\n          <h2 style="font-family:Fraunces,Georgia,serif;font-size:1.875rem">${esc(heading)}</h2>\n${paragraphs
          .map((p) => `          <p>${esc(p)}</p>`)
          .join("\n")}\n        </section>`,
    )
    .join("\n");
  const faq = page.faq?.length
    ? `\n        <section>\n          <h2 style="font-family:Fraunces,Georgia,serif;font-size:1.875rem">${page.lang === "fr" ? "Questions à traiter clairement" : page.lang === "nl" ? "Vragen die we helder beantwoorden" : "Questions worth answering plainly"}</h2>\n${page.faq
        .map(([q, a]) => `          <h3>${esc(q)}</h3>\n          <p>${esc(a)}</p>`)
        .join("\n")}\n        </section>`
    : "";
  const links = INTERNAL_LINKS.filter(([path]) => path !== page.path)
    .map(([path, label]) => `<a style="color:#8ab4ff" href="${path}">${esc(label)}</a>`)
    .join(" · ");
  return `    <div id="root">
      <main style="max-width:72rem;margin:0 auto;padding:3rem 1rem;font-family:'IBM Plex Sans',system-ui,sans-serif;color:#e8eef7">
        <nav aria-label="Breadcrumb"><a style="color:#8ab4ff" href="/">Peppol Suite</a> / ${esc(page.breadcrumb)}</nav>
        <h1 style="font-family:Fraunces,Georgia,serif;font-size:2.75rem;line-height:1.06;letter-spacing:-.02em;max-width:48rem">${esc(page.h1)}</h1>
        <p style="font-size:1.125rem;max-width:42rem">${esc(page.intro)}</p>
${sections}${faq}
        <nav aria-label="Peppol Suite pages" style="margin-top:3rem">${links}</nav>
      </main>
    </div>`;
}

function renderPage(page) {
  const url = `${SITE}${page.path}`;
  let html = shell;
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${page.lang}">`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${esc(page.description)}" />`,
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${url}" />${page.hreflangCluster ? `\n${hreflangTags()}` : ""}`,
  );
  const setMeta = (attr, key, value) => {
    html = html.replace(
      new RegExp(`<meta ${attr}="${key}" content="[^"]*" />`),
      `<meta ${attr}="${key}" content="${esc(value)}" />`,
    );
  };
  setMeta("property", "og:title", page.title);
  setMeta("property", "og:description", page.description);
  setMeta("property", "og:url", url);
  setMeta("property", "og:locale", page.locale ?? "en_BE");
  setMeta("name", "twitter:title", page.title);
  setMeta("name", "twitter:description", page.description);
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${jsonLd(page)}\n    </script>`,
  );
  // Replace the prerendered homepage body inside #root with this page's
  // extractable content. The shell body is: <div id="root">…</div> followed
  // by the module script tag.
  html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*(<script type="module")/, `${bodyHtml(page)}\n    $1`);
  return html;
}

for (const page of PAGES) {
  const out = join(dist, page.path.slice(1), "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, renderPage(page));
}

// Real 404: noindex, links back into the product. No app script — a dead
// URL should not boot the SPA or be indexed as a soft 404.
const notFoundLinks = INTERNAL_LINKS.map(
  ([path, label]) => `<a style="color:#8ab4ff" href="${path}">${esc(label)}</a>`,
).join(" · ");
const notFound = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0B2545" />
    <title>Page not found — Peppol Suite</title>
    <meta name="description" content="This page does not exist or has moved. Convert a PDF invoice to Peppol BIS 3.0 UBL XML, validate XML, or return to the Peppol Suite homepage." />
    <meta name="robots" content="noindex, follow" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  </head>
  <body style="background:#050b16;margin:0">
    <main style="max-width:72rem;margin:0 auto;padding:3rem 1rem;font-family:'IBM Plex Sans',system-ui,sans-serif;color:#e8eef7">
      <p style="font-size:.75rem;font-weight:500;letter-spacing:.18em;text-transform:uppercase">404</p>
      <h1 style="font-family:Fraunces,Georgia,serif;font-size:2.75rem;line-height:1.06">Page not found</h1>
      <p style="font-size:1.125rem;max-width:42rem">This page does not exist or has moved. Convert an invoice, validate XML, or return home.</p>
      <nav aria-label="Peppol Suite pages" style="margin-top:2rem">${notFoundLinks}</nav>
    </main>
  </body>
</html>
`;
writeFileSync(join(dist, "404.html"), notFound);

console.log(`Prerendered ${PAGES.length} public routes + 404.html into ${dist}/`);
