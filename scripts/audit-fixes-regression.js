// Audit fixes 2026-12-13: mobile tabs, sample quota, login plan context,
// pricing units/VAT note, per-route titles. UI/copy only — core untouched.
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const checks = [
  ["src/styles.css", ".converter-panels > .converter-panel.hidden"],
  ["src/styles.css", ".converter-mobile-tabs { position:sticky"],
  ["src/routes/converter.tsx", "isSample"],
  ["src/routes/converter.tsx", "prepareSampleButton"],
  ["src/routes/converter.tsx", "setIsSample(false)"],
  ["src/routes/converter.tsx", "converter-mobile-tabs"],
  ["src/routes/login.tsx", "plan-context-banner"],
  ["src/routes/login.tsx", "chosenTier"],
  ["src/routes/pricing.tsx", "pricing-units-note"],
  ["src/routes/index.tsx", "pricing-units-note"],
  ["src/components/shell.tsx", "ROUTE_TITLES"],
  ["src/components/shell.tsx", "document.title"],
];
let failed = 0;
for (const [file, needle] of checks) {
  const ok = read(file).includes(needle);
  console.log(`${ok ? "PASS" : "FAIL"} ${file} contains ${needle}`);
  if (!ok) failed++;
}
// Sample bypass must clear on edit (no free-conversion loophole).
const converter = read("src/routes/converter.tsx");
const editClears = /onChange=\{\(next\) => \{[^}]*setIsSample\(false\)/.test(converter);
console.log(`${editClears ? "PASS" : "FAIL"} editing sample fields clears sample flag`);
if (!editClears) failed++;
process.exit(failed ? 1 : 0);
