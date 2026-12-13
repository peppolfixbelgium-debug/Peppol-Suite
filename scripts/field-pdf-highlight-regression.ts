import assert from "node:assert/strict";
import { extractInvoice } from "@/lib/peppol/extract";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import {
  findFieldEvidence,
  textSourceItems,
  type SourceTextItem,
} from "@/lib/peppol/source-highlight";

// --- Sample invoice (text source): extracted values must be locatable. ---
const data = extractInvoice(SAMPLE_INVOICE_TEXT);
const sampleItems = textSourceItems(SAMPLE_INVOICE_TEXT);

for (const key of [
  "invoiceNumber",
  "issueDate", // stored ISO, printed 12/04/2026
  "dueDate",
  "supplierName",
  "supplierVat", // stored compact, printed "BE 1234.567.894"
  "customerName",
  "customerVat",
  "netAmount",
  "vatAmount",
  "payableAmount",
  "paymentAccount", // IBAN printed in groups of four
] as const) {
  const evidence = findFieldEvidence(sampleItems, key, data[key].value);
  assert.equal(evidence.status, "found", `${key}=${data[key].value} should be found, got ${evidence.status}`);
  assert.ok(evidence.snippet, `${key} should carry a source snippet`);
  assert.equal(evidence.rects.length, 0, "text source has no geometry to highlight");
}

const lineEvidence = findFieldEvidence(sampleItems, "line:0:description", data.lines[0].description);
assert.equal(lineEvidence.status, "found", "line description should be found");

// --- Honest non-matches: never invent a position. ---
assert.equal(findFieldEvidence(sampleItems, "currency", "EUR").status, "generic");
assert.equal(findFieldEvidence(sampleItems, "supplierCountry", "BE").status, "generic");
assert.equal(findFieldEvidence(sampleItems, "line:0:vatRate", "21").status, "generic");
assert.equal(findFieldEvidence(sampleItems, "invoiceNumber", "").status, "empty");
assert.equal(findFieldEvidence(null, "invoiceNumber", "INV-2026-0412").status, "no-source");
assert.equal(
  findFieldEvidence(sampleItems, "payableAmount", "9999.99").status,
  "not-found",
  "an edited total must not be pinpointed",
);

// Partial: legal suffix normalized away during extraction.
const partial = findFieldEvidence(sampleItems, "supplierName", "Acme Atelier Group BV");
assert.equal(partial.status, "partial");
assert.equal(partial.matchedText, "Acme Atelier");

// --- Geometry items (real PDF shape): page + proportional rect. ---
const pdfItems: SourceTextItem[] = [
  { page: 1, text: "Factuurnummer:", rect: { left: 0.08, top: 0.2, width: 0.16, height: 0.018 } },
  { page: 1, text: "INV-2026-0412", rect: { left: 0.26, top: 0.2, width: 0.18, height: 0.018 } },
  { page: 1, text: "Totaal te betalen EUR 1.512,50", rect: { left: 0.08, top: 0.8, width: 0.5, height: 0.02 } },
  { page: 2, text: "Vervaldatum 12 mei 2026", rect: { left: 0.08, top: 0.1, width: 0.4, height: 0.018 } },
  { page: 2, text: "Referentie 9000 en 9000", rect: { left: 0.08, top: 0.3, width: 0.4, height: 0.018 } },
];

const inv = findFieldEvidence(pdfItems, "invoiceNumber", "INV-2026-0412");
assert.equal(inv.status, "found");
assert.equal(inv.page, 1);
assert.equal(inv.rects.length, 1);
assert.ok(Math.abs(inv.rects[0].left - 0.26) < 0.001, "rect starts at the value item");
assert.ok(Math.abs(inv.rects[0].width - 0.18) < 0.001);

// Belgian amount formatting inside a longer item: sub-item slice only.
const payable = findFieldEvidence(pdfItems, "payableAmount", "1512.50");
assert.equal(payable.status, "found");
assert.equal(payable.rects.length, 1);
assert.ok(payable.rects[0].left > 0.3, "amount slice starts inside the item, not at its left edge");
assert.ok(payable.rects[0].left + payable.rects[0].width <= 0.58 + 0.001);

// ISO date printed with a Dutch month name, on page 2.
const due = findFieldEvidence(pdfItems, "dueDate", "2026-05-12");
assert.equal(due.status, "found");
assert.equal(due.page, 2);

// Repeated value: count is reported so the UI can warn.
const postal = findFieldEvidence(pdfItems, "supplierPostal", "9000");
assert.equal(postal.status, "found");
assert.equal(postal.matchCount, 2);

console.log("field-pdf-highlight regression: all assertions passed");
