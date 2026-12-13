import assert from "node:assert/strict";
import fs from "node:fs";
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const converter = read("src/routes/converter.tsx");
const journey = read("src/components/home-invoice-journey.tsx");
const index = read("src/routes/index.tsx");
const pricing = read("src/routes/pricing.tsx");
const dashboard = read("src/routes/dashboard.tsx");
const css = read("src/styles.css");

// FR CTA labels are short + buttons wrap instead of clipping.
assert.match(converter, /Préparer l’exemple · gratuit/);
assert.match(converter, /whitespace-normal text-center leading-tight/);
assert.match(converter, /tabFields: "Champs"/);
assert.match(css, /\.workflow-step-label \{[^}]*white-space:normal/);
// Quota/sample: chip + locked XML tell the sample-free story, no contradiction.
assert.match(converter, /isSample \? copy\.quotaChipSample/);
assert.match(converter, /xmlLockedSample/);
assert.match(converter, /Facture d’exemple · gratuit, aucune unité/);
// VAT/decimals: locale currency everywhere prices render, no toFixed money.
for (const [name, src] of [["index", index], ["pricing", pricing], ["dashboard", dashboard]]) {
  assert.doesNotMatch(src, /toFixed\(2\)/, `${name} still formats money with toFixed`);
  assert.match(src, /Intl\.NumberFormat\(locale|Intl\.NumberFormat\(LOCALES\[lang\]/, `${name} missing locale currency`);
}
// Translations: home visual line items + VAT label + amounts localized.
assert.match(index, /consulting: "Conseil"/);
assert.match(index, /vat: "TVA 21 %"/);
assert.match(index, /amountVat: "134,40 €"/);
assert.match(index, /amountVat: "€ 134,40"/);
assert.doesNotMatch(journey, />Consulting<|Project support|VAT 21%|€ 480\.00|€ 774\.40/);
assert.match(journey, /visual\.chipVat/);
console.log("fr-cta-quota-vat-i18n regression: OK");
