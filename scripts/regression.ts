import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extractInvoice } from "@/lib/peppol/extract";
import { validateInvoice, validateUblXml } from "@/lib/peppol/validate";
import { buildUblXml, calculateTotals } from "@/lib/peppol/xml";
import { isValidIban } from "@/lib/utils";

const callbackSource = readFileSync("api/auth/oauth/google/callback.ts", "utf8");
assert.ok(!callbackSource.includes("google_oauth_browser_discrepancy"));
assert.ok(!callbackSource.includes("google_oauth_token_exchange_diagnostic"));

const sample = `FACTUUR / FACTURE
Acme Atelier BV
Korenmarkt 12
9000 Gent
België
BTW BE 1234.567.894
IBAN BE68 5390 0754 7034
Factuurnummer: INV-2026-0412
Factuurdatum: 12/04/2026
Vervaldatum: 12/05/2026
Referentie klant: PO-2026-0412
Klant
Studio Nord SRL
Rue de la Loi 24
1000 Bruxelles
BTW BE 9876.543.265
Grafisch ontwerp website 1 1000.00 21% 1000.00
Hosting Q2 2026 1 250.00 21% 250.00
Subtotaal excl. BTW 1250.00
BTW 21% 262.50
Totaal te betalen EUR 1512.50`;

const data = extractInvoice(sample);
console.log("STANDARD DATA DEBUG", { invoiceNumber: data.invoiceNumber.value, buyerReference: data.buyerReference.value, lines: data.lines.length, net: data.netAmount.value, vat: data.vatAmount.value, payable: data.payableAmount.value, issues: validateInvoice(data).issues.map((i) => i.code) });
assert.equal(data.lines.length, 2);
assert.equal(data.buyerReference.value, "PO-2026-0412");
assert.equal(data.lines[0].lineTotal, "1000.00");
assert.equal(validateInvoice(data).ok, true);
assert.deepEqual(calculateTotals(data), {
  lineNetTotal: 1250,
  allowance: 0,
  charge: 0,
  taxExclusive: 1250,
  vatBreakdown: [{ rate: "21", taxable: 1250, tax: 262.5 }],
  vat: 262.5,
  taxInclusive: 1512.5,
  prepaid: 0,
  rounding: 0,
  payable: 1512.5,
});

const xml = buildUblXml(data);
assert.equal((xml.match(/<cac:InvoiceLine\b/g) || []).length, 2);
assert.equal((xml.match(/<cac:TaxSubtotal>/g) || []).length, 1);
assert.match(xml, /<cbc:BuyerReference>PO-2026-0412<\/cbc:BuyerReference>/);
assert.match(xml, /<cbc:EndpointID schemeID="0208">1234567894<\/cbc:EndpointID>/);
assert.match(xml, /<cbc:EndpointID schemeID="0208">9876543265<\/cbc:EndpointID>/);
assert.equal(validateUblXml(xml).ok, true);
assert.equal(isValidIban("BE68 5390 0754 7034"), true);

const bpost = extractInvoice(`BPOST NV\nMuntstraat 1, 1000 Brussels\nBE 0200.123.456\nInvoice #INV-2026-001\nDate: 15/08/2026\nBill to: Jan Peeters, BE 0550.123.456\nIBAN: BE71 0961 2345 6789\nDescription: Postal services\nAmount excl VAT: 100 EUR\nVAT 21%: 21 EUR\nTotal: 121 EUR`);
assert.equal(bpost.invoiceNumber.value, "INV-2026-001");
assert.equal(bpost.issueDate.value, "2026-08-15");
assert.equal(bpost.lines.length, 1);
assert.equal(bpost.lines[0].lineTotal, "100.00");
assert.equal(bpost.netAmount.value, "100.00");
assert.equal(bpost.vatAmount.value, "21.00");
assert.equal(bpost.payableAmount.value, "121.00");
assert.equal(bpost.supplierVat.value, "BE0200123456");
assert.equal(bpost.customerVat.value, "BE0550123456");
assert.equal(bpost.paymentAccount.value, "");
assert.equal(validateInvoice(bpost).ok, false);
assert.ok(validateInvoice(bpost).issues.some((i) => i.code === "PEPPOL-COMMON-R043"));

const bpostInvalidIban = structuredClone(bpost);
bpostInvalidIban.paymentAccount.value = "BE71096123456789";
assert.ok(!isValidIban(bpostInvalidIban.paymentAccount.value));
assert.ok(validateInvoice(bpostInvalidIban).issues.some((i) => i.code === "IBAN-01"));

const collision = extractInvoice(`INVOICE\nE2E-SUCCESS-COLLISION\nInvoice date: 15/09/2026\nSupplier Demo SRL\nRue Test 10\n2000 Antwerpen\nVAT number: BE0123456749\nCustomer Demo BV\nAvenue Test 20\n2000 Antwerpen\nVAT number: BE0987654394\nIBAN: BE36 2010 0052 7281\nSubtotal excl VAT: 100.00 EUR\nVAT 21%: 21.00 EUR\nTotal due: 121.00 EUR`);
assert.equal(collision.vatAmount.value, "21.00");
assert.equal(collision.paymentAccount.value, "BE36201000527281");
assert.notEqual(collision.vatAmount.value, "123456749.00");
assert.notEqual(collision.paymentAccount.value, "BE0123456749Street");
assert.equal(validateInvoice(collision).ok, false);
assert.ok(!validateInvoice(collision).issues.some((i) => i.code === "BR-CO-14"));
assert.ok(!validateInvoice(collision).issues.some((i) => i.code === "IBAN-01"));

const dateBeforeInvoice = extractInvoice(`Invoice date: 15/08/2026\nSupplier BV\nInvoice #REAL-2026-009\nTotal: 121 EUR`);
assert.equal(dateBeforeInvoice.invoiceNumber.value, "REAL-2026-009");
assert.equal(dateBeforeInvoice.issueDate.value, "2026-08-15");

const splitLabels = extractInvoice(`INVOICE\nINV-2026-011\nInvoice date\n15/09/2026\nSupplier BV\nBuyer SRL\nVAT BE 1234.567.894\nVAT BE 9876.543.265\nTotal due 121 EUR\nPurchase order\nPO-2026-011`);
console.log("SPLIT LABEL DEBUG", { invoiceNumber: splitLabels.invoiceNumber.value, issueDate: splitLabels.issueDate.value, orderReference: splitLabels.orderReference.value });
assert.equal(splitLabels.invoiceNumber.value, "INV-2026-011");
assert.equal(splitLabels.issueDate.value, "2026-09-15");
assert.equal(splitLabels.orderReference.value, "PO-2026-011");

const integerAmounts = extractInvoice(`Invoice #INT-2026-010\nSubtotal excl VAT: 1000 EUR\nVAT 21%: 210 EUR\nTotal due: 1210 EUR`);
assert.equal(integerAmounts.netAmount.value, "1000.00");
assert.equal(integerAmounts.vatAmount.value, "210.00");
assert.equal(integerAmounts.payableAmount.value, "1210.00");

const noLines = structuredClone(data);
noLines.lines = [];
assert.ok(validateInvoice(noLines).issues.some((i) => i.code === "BR-16"));
assert.ok(!buildUblXml(noLines).includes("<cac:InvoiceLine>"));

const multi = structuredClone(data);
multi.lines[1].vatRate = "6";
multi.vatAmount.value = "225.00";
multi.payableAmount.value = "1475.00";
assert.equal(validateInvoice(multi).ok, true);
assert.equal((buildUblXml(multi).match(/<cac:TaxSubtotal>/g) || []).length, 2);

const credit = structuredClone(data);
credit.invoiceTypeCode.value = "381";
credit.lines[0].quantity = "-1";
credit.lines[0].lineTotal = "-1000.00";
credit.lines[1].quantity = "-1";
credit.lines[1].lineTotal = "-250.00";
credit.netAmount.value = "-1250.00";
credit.vatAmount.value = "-262.50";
credit.payableAmount.value = "-1512.50";
assert.equal(validateInvoice(credit).ok, true);
const creditXml = buildUblXml(credit);
assert.match(creditXml, /<CreditNote\b/);
assert.match(creditXml, /<cbc:CreditNoteTypeCode>381<\/cbc:CreditNoteTypeCode>/);
assert.equal((creditXml.match(/<cac:CreditNoteLine\b/g) || []).length, 2);
console.log("CREDIT XML:", creditXml);
console.log("CREDIT XML VALIDATION:", validateUblXml(creditXml));
assert.equal(validateUblXml(creditXml).ok, true);

const bad = validateUblXml("<Invoice><cbc:CustomizationID>wrong</cbc:CustomizationID></Invoice>");
assert.equal(bad.ok, false);
assert.ok(bad.issues.some((i) => i.code === "PEPPOL-EN16931-R004"));

// ZUGFeRD / Factur-X (CII) detection: one clear message, no UBL cascade.
const ciiEn16931 = `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100">
  <rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>urn:cen.eu:en16931:2017</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext>
</rsm:CrossIndustryInvoice>`;
const ciiResult = validateUblXml(ciiEn16931);
assert.equal(ciiResult.ok, false);
assert.equal(ciiResult.issues.length, 1);
assert.equal(ciiResult.issues[0].code, "FORMAT-CII");
assert.match(ciiResult.issues[0].message, /EN 16931 \(COMFORT\)/);
assert.match(ciiResult.issues[0].hint, /4 January 2027/);

const ciiExtended = ciiEn16931.replace("urn:cen.eu:en16931:2017", "urn:factur-x.eu:1p0:extended");
const extResult = validateUblXml(ciiExtended);
assert.equal(extResult.issues.length, 1);
assert.match(extResult.issues[0].message, /EXTENDED/);

// Malformed / non-UBL input behaviour unchanged.
const malformed = validateUblXml("not xml at all");
assert.equal(malformed.ok, false);
assert.ok(malformed.issues.some((i) => i.code === "XML-01" || i.code === "XML-02"));
assert.ok(!malformed.issues.some((i) => i.code === "FORMAT-CII"));

console.log("REGRESSION PASS");
