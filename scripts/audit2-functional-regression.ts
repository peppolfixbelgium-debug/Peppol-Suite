import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extractInvoice } from "@/lib/peppol/extract";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import { PRICING } from "@/lib/peppol/pricing";
import { detectCiiFormat, validateInvoice, validateUblXml } from "@/lib/peppol/validate";
import { buildUblXml, suggestedFilename } from "@/lib/peppol/xml";

// Sample: extract -> validate -> prepare XML -> validate XML, all clean.
const data = extractInvoice(SAMPLE_INVOICE_TEXT);
assert.equal(data.invoiceNumber.value, "INV-2026-0412");
assert.equal(data.lines.length, 2);
assert.equal(data.payableAmount.value, "1512.50");
assert.deepEqual(validateInvoice(data), { ok: true, issues: [] });
const xml = buildUblXml(data);
assert.equal(suggestedFilename(data), "INV-2026-0412.xml");
assert.deepEqual(validateUblXml(xml), { ok: true, issues: [] });

// Bad / empty / garbage XML must fail with coded issues, never pass.
assert.equal(validateUblXml("").ok, false);
assert.equal(validateUblXml("hello").ok, false);
const bad = validateUblXml("<Invoice><ID>1</ID></Invoice>");
assert.equal(bad.ok, false);
assert.ok(bad.issues.some((issue) => issue.code === "PEPPOL-EN16931-R004"));

// CII (ZUGFeRD/Factur-X) is recognised and explained, not checked as UBL.
const cii =
  '<?xml version="1.0"?><rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"><rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"><ram:ID>urn:factur-x.eu:1p0:basic</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext></rsm:CrossIndustryInvoice>';
assert.equal(detectCiiFormat(cii)?.profile, "BASIC");
const ciiResult = validateUblXml(cii);
assert.equal(ciiResult.ok, false);
assert.deepEqual(ciiResult.issues.map((issue) => issue.code), ["FORMAT-CII"]);

// Pricing: annual saving maths and EN/FR/NL localisation stay consistent.
for (const tier of PRICING.tiers) {
  assert.deepEqual(Object.keys(tier.localized).sort(), ["en", "fr", "nl"]);
  if (tier.price > 0) {
    const saving = ((tier.price * 12 - tier.annualPrice) / (tier.price * 12)) * 100;
    assert.ok(Math.abs(saving - tier.annualDiscountPercent) < 0.1, `${tier.id} annual saving ${saving}`);
  }
}
assert.equal(PRICING.tiers[0].bulk, 0, "Free plan must not include bulk units");

// Source guards for audit-2 fixes.
const bulk = readFileSync("src/routes/bulk.tsx", "utf8");
assert.match(bulk, /summary\.push\(\[row\.name, row\.status, output\]\.map\(csvCell\)\.join\(","\)\)/);
assert.match(bulk, /freshQuota = await fetchQuota\(\)/, "bulk must refresh quota before processing");
const pdf = readFileSync("src/lib/peppol/pdf.ts", "utf8");
assert.match(pdf, /TOO_MANY_PAGES/, "PDFs over 50 pages must be refused, not silently truncated");
const validate = readFileSync("src/routes/validate.tsx", "utf8");
assert.match(validate, /Importer un XML/);
assert.match(validate, /ÉCHEC/);
assert.doesNotMatch(validate, />\s*Upload XML\s*</);
const home = readFileSync("src/routes/index.tsx", "utf8");
assert.doesNotMatch(home, /Compliant · Connected|Conforme · Connecté|Conform · Verbonden/, "hero must not imply network connection");
assert.doesNotMatch(home, /0734\.123\.456/, "hero demo VAT must satisfy mod-97");

console.log("AUDIT2 FUNCTIONAL PASS");
