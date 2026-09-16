import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/routes/bulk.tsx", "utf8");

for (const phrase of [
  "Sign in to use bulk conversion.",
  "Connectez-vous pour utiliser la conversion par lot.",
  "Meld je aan om bulkconversie te gebruiken.",
  "Bulk document units",
  "Unités de documents par lot",
  "Bulkeenheden voor documenten",
  "Monthly bulk document limit reached.",
  "Limite mensuelle de documents par lot atteinte.",
  "Maandelijkse limiet voor bulkdocumenten bereikt.",
  "PASS — READY",
  "RÉUSSI — PRÊT",
  "GESLAAGD — KLAAR",
]) {
  assert.ok(source.includes(phrase), `Missing localized bulk copy: ${phrase}`);
}

assert.match(source, /const copy = bulkCopy\[lang\]/);
assert.match(source, /copy\.signIn/);
assert.match(source, /copy\.units/);
assert.match(source, /copy\.limitReached/);
assert.match(source, /copy\.ready/);
assert.doesNotMatch(source, />Sign in to use bulk conversion\.<\/p>/);
assert.doesNotMatch(source, />Bulk document units:/);
assert.doesNotMatch(source, /status:\s*"Monthly bulk document limit reached\."/);
assert.doesNotMatch(source, /status:\s*"PASS — READY"/);

console.log("BULK I18N PASS");
