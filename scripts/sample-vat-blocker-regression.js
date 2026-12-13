import assert from "node:assert/strict";
import fs from "node:fs";
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const sample = read("src/lib/peppol/sample.ts");
const converter = read("src/routes/converter.tsx");
const pricing = read("src/lib/peppol/pricing.ts");
const bulk = read("src/routes/bulk.tsx");
const validate = read("src/routes/validate.tsx");
const notFound = read("src/lib/error-component.tsx");

// Sample buyer VAT is R062-valid (0-start, mod-97) and line items neutral.
assert.match(sample, /0987\.654\.394/);
assert.doesNotMatch(sample, /9876\.543\.265|Grafisch ontwerp/);
// Banner reflects warnings instead of plain PASS.
assert.match(converter, /passWarnings/);
assert.match(converter, /RÉUSSI AVEC/);
assert.match(converter, /warningIssues > 0/);
// Quota: anonymous 3 vs free-account 5 stated where users act.
assert.match(converter, /anonymous trial \(5\/month with a free account\)/);
assert.match(pricing, /5 document units\/month with a free account \(3\/month anonymously\)/);
assert.match(pricing, /avec un compte gratuit \(3\/mois en anonyme\)/);
// Bulk gate: free account alone is not enough.
assert.match(bulk, /a free account alone is not enough/);
assert.match(bulk, /un compte gratuit seul ne suffit pas/);
// FR leaks: validate upload + FAIL, localized 404.
assert.match(validate, /Importer un XML/);
assert.match(validate, /ÉCHEC/);
assert.doesNotMatch(validate, />\s*Upload XML\s*</);
assert.match(notFound, /Page introuvable/);
console.log("sample-vat-blocker regression ok");
