import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/routes/bulk.tsx", "utf8");

for (const phrase of [
  "Download report",
  "Télécharger le rapport",
  "Rapport downloaden",
  "Bulk readiness summary",
  "Résumé de préparation du lot",
  "Overzicht bulkgereedheid",
  "Blocking issues",
  "Contrôles bloquants",
  "Blokkerende controles",
  "peppol-bulk-readiness-report.csv",
]) {
  assert.ok(source.includes(phrase), `Missing bulk readiness report contract: ${phrase}`);
}

assert.match(source, /function downloadReport\(\)/);
assert.match(source, /const blocking = new Map<string, number>\(\)/);
assert.match(source, /row\.blockingCodes/);
assert.match(source, /downloadBlob\("peppol-bulk-readiness-report\.csv"/);
assert.match(source, /const readyCount = rows\.filter\(isReady\)\.length/);
assert.match(source, /const blockedCount = Math\.max\(0, rows\.length - readyCount - unreadableCount - notInvoiceCount\)/);
assert.match(source, /<section className="mt-6 rounded-xl border border-border p-4">/);

console.log("BULK READINESS REPORT PASS");
