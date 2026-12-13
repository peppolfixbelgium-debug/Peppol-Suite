import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const component = read("src/components/version-readiness.tsx");
const readiness = read("src/routes/readiness.tsx");
const validatePage = read("src/routes/validate.tsx");
const validator = read("src/lib/peppol/validate.ts");
const issues = read("src/components/issues-list.tsx");

const checks = [
  ["official 3.1.0 title EN/FR/NL", component.includes("Peppol BIS Billing 3.1.0") && component.includes("Prêt pour") && component.includes("Klaar voor")],
  ["current version 3.0.21 + hotfix 3.0.22", component.includes("3.0.21") && component.includes("3.0.22")],
  ["simple ready highlight, no 3.0.1 in user copy", component.includes("badge: \"Ready for") && !component.includes("not 3.0.1") && !component.includes("pas la 3.0.1")],
  ["mandatory 22 Feb 2027 wording", component.includes("22 February 2027") && component.includes("22 février 2027") && component.includes("22 februari 2027")],
  ["R043 + R062 + May 2027", component.includes("R043") && component.includes("R062") && component.includes("May 2027")],
  ["official release-notes link", component.includes("https://docs.peppol.eu/poacc/billing/3.0/2026-Q4/release-notes/")],
  ["readiness page shows notice", readiness.includes("<VersionReadiness lang={lang} />")],
  ["validator page shows notice", validatePage.includes("<VersionReadiness lang={lang} compact />")],
  ["validator R062 mentions 3.1.0", (validator.match(/Peppol BIS Billing 3\.1\.0/g) ?? []).length >= 3],
  ["FR/NL issue copy mentions 3.1.0", issues.includes("obligatoire le 22 février 2027") && issues.includes("verplicht vanaf 22 februari 2027")],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log(`version-readiness: ${checks.length}/${checks.length} checks passed`);
