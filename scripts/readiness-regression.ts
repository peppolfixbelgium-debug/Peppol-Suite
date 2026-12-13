import assert from "node:assert/strict";
import fs from "node:fs";
import { extractInvoice } from "@/lib/peppol/extract";
import { buildReadinessSummary } from "@/lib/peppol/readiness";
import { validateInvoice } from "@/lib/peppol/validate";

const text = `INVOICE
Invoice #READINESS-2026-001
Invoice date: 15/09/2026
Supplier Demo BV
Rue Test 10
2000 Antwerpen
VAT: BE0123456749
Customer Demo SRL
Avenue Test 20
1000 Brussels
VAT: BE0987654394
IBAN: BE36 2010 0052 7281
Description: Consulting services
Subtotal excl VAT: 100.00 EUR
VAT 21%: 21.00 EUR
Total due: 121.00 EUR`;

const data = extractInvoice(text);
const validation = validateInvoice(data);
const summary = buildReadinessSummary(data, validation);

assert.equal(summary.ready, validation.ok);
assert.equal(summary.total, 6);
assert.ok(summary.score >= 0 && summary.score <= 100);
assert.equal(summary.items.length, 6);
assert.ok(summary.items.some((item) => item.area === "validation"));
assert.ok(summary.nextAction.length > 0);

const incomplete = structuredClone(data);
incomplete.paymentAccount.value = "";
incomplete.paymentReference.value = "";
const incompleteSummary = buildReadinessSummary(incomplete, validateInvoice(incomplete));
assert.equal(incompleteSummary.items.find((item) => item.area === "payment")?.complete, false);
assert.ok(incompleteSummary.score < summary.score);

const center = fs.readFileSync("src/components/readiness-center.tsx", "utf8");
for (const required of ["Centre de préparation", "Gereedheidscentrum", "summary, lang = \"en\"", "labels.areas[item.area]"]) {
  assert.ok(center.includes(required), `Missing readiness-center localization requirement: ${required}`);
}
const route = fs.readFileSync("src/routes/readiness.tsx", "utf8");
assert.ok(route.includes("<ReadinessCenter summary={summary} lang={lang} />"), "Readiness route must pass the active locale to ReadinessCenter.");
for (const required of ["Your path to Peppol-ready", "Votre parcours vers Peppol", "Uw weg naar Peppol-klaar", "<OnboardingSteps lang={lang} submitted={Boolean(submitted)} ready={Boolean(submitted) && validation.ok} />"]) {
  assert.ok(route.includes(required), `Missing onboarding requirement: ${required}`);
}

const r062Data = structuredClone(data);
r062Data.customerVat.value = "BE9876543265";
const r062Validation = validateInvoice(r062Data);
const r062Summary = buildReadinessSummary(r062Data, { ok: true, issues: r062Validation.issues.filter((issue) => issue.severity === "warning") });
assert.ok(r062Validation.issues.some((issue) => issue.code === "PEPPOL-COMMON-R062" && issue.severity === "warning"));
assert.ok(r062Summary.nextAction.includes("R062"));
assert.ok(r062Summary.items.find((item) => item.area === "validation")?.detail.includes("R062"));

console.log("READINESS REGRESSION PASS", { score: summary.score, completed: summary.completed, nextAction: summary.nextAction });
