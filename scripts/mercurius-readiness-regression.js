import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const component = read("src/components/mercurius-readiness.tsx");
const readiness = read("src/routes/readiness.tsx");

const checks = [
  ["badge EN/FR/NL", component.includes("Mercurius moves after December 2026") && component.includes("Mercurius déménage après décembre 2026") && component.includes("Mercurius verhuist na december 2026")],
  ["current service stops Dec 2026, new platform", component.includes("stops in December 2026 and moves to a new platform")],
  ["send to authority own Peppol ID", component.includes("authority’s own Peppol ID")],
  ["re-check before first 2027 invoice per public customer", component.includes("Before your first 2027 invoice to each public customer") && component.includes("per public customer")],
  ["0208 enterprise number format", component.includes("0208: followed by its enterprise number")],
  ["FR/NL action present", component.includes("première facture 2027") && component.includes("eerste factuur van 2027")],
  ["honest: no live lookup, no transmit", component.includes("does not look up live Peppol registration") && component.includes("does not transmit invoices")],
  ["source link", component.includes("ordogrid.com/en/news/invoicing-what-changes-on-1-january-2027")],
  ["readiness page shows panel first", readiness.includes("<MercuriusReadiness lang={lang} /><VersionReadiness")],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log(`mercurius-readiness: ${checks.length}/${checks.length} checks passed`);
