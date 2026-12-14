import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const validator = read("src/lib/peppol/validate.ts");
const component = read("src/components/version-readiness.tsx");
const issues = read("src/components/issues-list.tsx");

const checks = [
  ["Greek EL/GR warning helper exists", validator.includes("greekVatWarning") && validator.includes("BR-CO-09/GR-R-003")],
  ["warning only, not error", /return warn\(\s*"BR-CO-09\/GR-R-003"/.test(validator)],
  ["leave-alone wording, no rewrite EL<->GR", validator.includes("do not rewrite EL to GR or GR to EL") && !/replace\(.*EL.*GR/.test(validator)],
  ["both rules named", validator.includes("BR-CO-09 no longer accepts EL") && validator.includes("GR-R-003 still requires EL")],
  ["invoice + UBL paths warn", (validator.match(/greekVatWarning\(/g) ?? []).length >= 3],
  ["existing Belgian blocking unchanged", validator.includes('"VAT-01"') && validator.includes('"VAT-02"') && validator.includes("PEPPOL-COMMON-R062")],
  ["readiness note EN/FR/NL", component.includes("Greek VAT (EL)") && component.includes("TVA grecque (EL)") && component.includes("Griekse btw (EL)")],
  ["FR/NL issue copy leave-alone", issues.includes("ne réécrivez pas EL en GR") && issues.includes("herschrijf EL niet naar GR")],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log(`greek-vat-el-gr: ${checks.length}/${checks.length} checks passed`);
