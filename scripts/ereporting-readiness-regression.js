import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const component = read("src/components/ereporting-readiness.tsx");
const readiness = read("src/routes/readiness.tsx");

const checks = [
  ["2028 badge EN/FR/NL", component.includes("Belgian e-reporting") && component.includes("e-reporting belge") && component.includes("Belgische e-reporting")],
  ["adopted 3 Dec 2026", component.includes("3 December 2026") && component.includes("3 décembre 2026") && component.includes("3 december 2026")],
  ["starts 1 Jan 2028", component.includes("1 January 2028") && component.includes("1er janvier 2028") && component.includes("1 januari 2028")],
  ["both sides report", component.includes("both sides report") && component.includes("les deux parties déclarent") && component.includes("beide partijen rapporteren")],
  ["received-invoice path + five days", component.includes("Invoices you receive") && component.includes("five calendar days") && component.includes("cinq jours calendrier") && component.includes("vijf kalenderdagen")],
  ["sent-invoice path", component.includes("Invoices you send") && component.includes("Factures que vous envoyez") && component.includes("Facturen die u verstuurt")],
  ["royal decree pending honesty", component.includes("Royal Decree") && component.includes("arrêté royal") && component.includes("koninklijk besluit")],
  ["not an Access Point, does not report yet", component.includes("not a certified Access Point") && component.includes("does not transmit or report")],
  ["source link", component.includes("deloitte.com/be/en/services/tax/blogs/belgium-adopts-near-real-time-e-reporting")],
  ["readiness page shows panel", readiness.includes("<EreportingReadiness lang={lang} />")],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log(`ereporting-readiness: ${checks.length}/${checks.length} checks passed`);
