import fs from "node:fs";

const component = fs.readFileSync("src/components/guided-fix.tsx", "utf8");
const readiness = fs.readFileSync("src/routes/readiness.tsx", "utf8");
const form = fs.readFileSync("src/components/invoice-form.tsx", "utf8");

for (const required of ["Guided fixes", "Corrections guidées", "Begeleide correcties", "BR-02", "BR-07", "BR-16", "Open converter & fix", "Fix this", "targetFor", "invoice-field-invoiceNumber", "invoice-field-supplierVat", "invoice-field-customerVat", "invoice-field-netAmount", "invoice-field-vatAmount", "invoice-field-payableAmount", "invoice-lines"]) {
  if (!component.includes(required) && !form.includes(required)) throw new Error(`Missing guided-fix requirement: ${required}`);
}
if (!readiness.includes('import { GuidedFix } from "@/components/guided-fix";')) throw new Error("Readiness page does not import GuidedFix.");
if (!readiness.includes("<GuidedFix result={validation} lang={lang} />")) throw new Error("Readiness page is not connected to GuidedFix.");

for (const target of [
  "invoice-field-invoiceNumber",
  "invoice-field-supplierName",
  "invoice-field-customerName",
  "invoice-field-supplierVat",
  "invoice-field-customerVat",
  "invoice-field-supplierStreet",
  "invoice-field-customerStreet",
  "invoice-field-buyerReference",
  "invoice-field-netAmount",
  "invoice-field-vatAmount",
  "invoice-field-payableAmount",
  "invoice-lines",
]) {
  if (!form.includes(target)) throw new Error(`Missing converter target: ${target}`);
}

console.log("GUIDED FIX REGRESSION PASS");
