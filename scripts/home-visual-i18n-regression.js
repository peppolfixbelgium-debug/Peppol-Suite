import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/routes/index.tsx", "utf8");

assert.match(source, /const visualCopy = \{/);
assert.match(source, /invoice: "Invoice\.pdf"/);
assert.match(source, /invoice: "Facture\.pdf"/);
assert.match(source, /invoice: "Factuur\.pdf"/);
assert.match(source, /valid: "Valid UBL 2\.1"/);
assert.match(source, /valid: "UBL 2\.1 valide"/);
assert.match(source, /valid: "Geldige UBL 2\.1"/);
assert.match(source, /builtFor: "Built for European businesses"/);
assert.match(source, /builtFor: "Conçu pour les entreprises européennes"/);
assert.match(source, /builtFor: "Gebouwd voor Europese bedrijven"/);
assert.match(source, /const visual = visualCopy\[lang\]/);

assert.match(source, /popular: "Popular"/);
assert.match(source, /popular: "Populaire"/);
assert.match(source, /popular: "Populair"/);
assert.match(source, /\{copy\[lang\]\.popular\}/);
assert.doesNotMatch(source, />Popular<\/span>/);

console.log("HOME VISUAL I18N PASS");
