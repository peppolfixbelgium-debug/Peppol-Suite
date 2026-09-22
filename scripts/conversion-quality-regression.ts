import assert from "node:assert/strict";
import { extractInvoice } from "@/lib/peppol/extract";
import { validateInvoice } from "@/lib/peppol/validate";
import { buildUblXml } from "@/lib/peppol/xml";

type Fixture = { name: string; text: string; expected: Record<string, string | number>; valid: boolean };

const fixtures: Fixture[] = [
  {
    name: "Belgian day-first invoice",
    text: `FACTURE
Atelier Nord
Rue de Namur 10
1000 Bruxelles
VAT: BE 1234.567.894
IBAN BE68 5390 0754 7034
Invoice number: INV-2026-0412
Invoice date: 04/12/2026
Due date: 04/01/2027
Bill to:
Client Horizon BV
Meir 20
2000 Antwerpen
VAT BE 9876.543.265
Purchase order: PO-2026-0412
Description: Design services
Amount excl VAT: 1500.00 EUR
Subtotal excl VAT: 1500.00 EUR
VAT 21%: 315.00 EUR
Total due: 1815.00 EUR`,
    expected: { invoiceNumber: "INV-2026-0412", issueDate: "2026-12-04", dueDate: "2027-01-04", orderReference: "PO-2026-0412", paymentAccount: "BE68539007547034", netAmount: "1500.00", vatAmount: "315.00", payableAmount: "1815.00", lines: 1 },
    valid: true,
  },
  {
    name: "Belgian month/day-looking date remains day-first",
    text: `INVOICE
Supplier BV
VAT BE 1234.567.894
Invoice #DATE-2026-002
Date: 12/04/2026
Customer SRL
VAT BE 9876.543.265
Description: Consulting
Amount excl VAT: 1000,00 EUR
VAT 21%: 210,00 EUR
Total: 1210,00 EUR`,
    expected: { invoiceNumber: "DATE-2026-002", issueDate: "2026-04-12", netAmount: "1000.00", vatAmount: "210.00", payableAmount: "1210.00", lines: 1 },
    valid: false,
  },
  {
    name: "Same-line Bill to party split remains supported",
    text: `INVOICE
Supplier BV
VAT BE 1234.567.894
Bill to: Customer SRL
VAT BE 9876.543.265
Invoice #PARTY-001
Invoice date: 2026-04-12
Total: 121.00 EUR`,
    expected: { supplierName: "Supplier BV", customerName: "Customer SRL", invoiceNumber: "PARTY-001", issueDate: "2026-04-12" },
    valid: false,
  },
  {
    name: "Same-line facture à party split remains supported",
    text: `FACTURE
Fournisseur SRL
TVA BE 1234.567.894
Facture à: Client Horizon
TVA BE 9876.543.265
Numéro de facture: PARTY-002
Date de facture: 2026-04-12
Total: 121.00 EUR`,
    expected: { supplierName: "Fournisseur SRL", customerName: "Client Horizon", invoiceNumber: "PARTY-002", issueDate: "2026-04-12" },
    valid: false,
  },
  {
    name: "ISO date",
    text: `Invoice #ISO-2026-003
Invoice date: 2026-04-12
Supplier BV
VAT BE 1234.567.894
Customer SRL
VAT BE 9876.543.265
Description: Software
Amount excl VAT: 250.00 EUR
VAT 21%: 52.50 EUR
Total due: 302.50 EUR`,
    expected: { invoiceNumber: "ISO-2026-003", issueDate: "2026-04-12", netAmount: "250.00", vatAmount: "52.50", payableAmount: "302.50", lines: 1 },
    valid: false,
  },
];

for (const fixture of fixtures) {
  const data = extractInvoice(fixture.text);
  for (const [key, expected] of Object.entries(fixture.expected)) {
    const actual = key === "lines" ? data.lines.length : data[key as keyof typeof data]?.value;
    assert.equal(actual, expected, `${fixture.name}: ${key}`);
  }
  const validation = validateInvoice(data);
  assert.equal(validation.ok, fixture.valid, `${fixture.name}: validation state — ${validation.issues.map((issue) => `${issue.code}: ${issue.message}`).join(" | ")}`);
  if (fixture.valid) assert.equal(validation.ok, true);
  const xml = buildUblXml(data);
  if (data.issueDate.value) assert.match(xml, new RegExp(`<cbc:IssueDate>${data.issueDate.value}</cbc:IssueDate>`));
}

console.log(`CONVERSION FIXTURE PASS: ${fixtures.length} Belgian date/amount/party/reference fixtures`);
