import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Confidence, InvoiceData, InvoiceField, InvoiceLine } from "@/lib/peppol/types";
import { t, type Lang } from "@/lib/peppol/i18n";
import { cn } from "@/lib/utils";

function Conf({ c, lang }: { c: Confidence; lang: Lang }) {
  const tone = c === "high" ? "ok" : c === "medium" ? "warn" : "danger";
  const label = c === "high" ? t(lang, "conf_high") : c === "medium" ? t(lang, "conf_medium") : t(lang, "conf_low");
  return <Badge tone={tone}>{label}</Badge>;
}

function Field({
  label,
  field,
  onChange,
  lang,
  type = "text",
  id,
}: {
  label: string;
  field: InvoiceField;
  onChange: (next: InvoiceField) => void;
  lang: Lang;
  type?: string;
  id?: string;
}) {
  return (
    <label className="grid gap-1" id={id ? `${id}-field` : undefined}>
      <span className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
        {label}
        <Conf c={field.confidence} lang={lang} />
      </span>
      <Input
        id={id}
        type={type}
        value={field.value}
        onChange={(e) => onChange({ value: e.target.value, confidence: "high" })}
      />
    </label>
  );
}

export function InvoiceForm({
  data,
  onChange,
  lang,
}: {
  data: InvoiceData;
  onChange: (next: InvoiceData) => void;
  lang: Lang;
}) {
  const set = <K extends keyof InvoiceData>(key: K, value: InvoiceData[K]) =>
    onChange({ ...data, [key]: value });

  const setLine = (i: number, patch: Partial<InvoiceLine>) => {
    const lines = data.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l));
    onChange({ ...data, lines });
  };

  return (
    <div className="invoice-form grid gap-6">
      <section className="invoice-form-section grid gap-3">
        <h3 className="text-sm font-medium">{t(lang, "f_invoice")}</h3>
        <div className="invoice-main-fields grid gap-3 sm:grid-cols-2">
          <Field id="invoice-field-invoiceNumber" label={t(lang, "f_invoice")} field={data.invoiceNumber} lang={lang} onChange={(f) => set("invoiceNumber", f)} />
          <label className="grid gap-1">
            <span className="text-xs font-medium text-muted">Document type</span>
            <select
              className="h-11 rounded-md border border-border bg-surface px-3 text-sm"
              value={data.invoiceTypeCode.value}
              onChange={(e) => set("invoiceTypeCode", { value: e.target.value, confidence: "high" })}
            >
              <option value="380">380 — Invoice</option>
              <option value="381">381 — Credit note</option>
            </select>
          </label>
          <Field id="invoice-field-currency" label={t(lang, "f_currency")} field={data.currency} lang={lang} onChange={(f) => set("currency", f)} />
          <Field id="invoice-field-issueDate" label={t(lang, "f_issue")} field={data.issueDate} lang={lang} type="date" onChange={(f) => set("issueDate", f)} />
          <Field id="invoice-field-dueDate" label={t(lang, "f_due")} field={data.dueDate} lang={lang} type="date" onChange={(f) => set("dueDate", f)} />
          <Field id="invoice-field-buyerReference" label={t(lang, "f_buyer_ref")} field={data.buyerReference} lang={lang} onChange={(f) => set("buyerReference", f)} />
          <Field id="invoice-field-orderReference" label={t(lang, "f_order_ref")} field={data.orderReference} lang={lang} onChange={(f) => set("orderReference", f)} />
        </div>
      </section>

      <div className="invoice-party-grid grid gap-6 lg:grid-cols-2">
        <section className="grid gap-3 rounded-xl border border-border bg-elevated p-4">
          <h3 className="text-sm font-medium">{t(lang, "supplier")}</h3>
          <Field id="invoice-field-supplierName" label={t(lang, "f_name")} field={data.supplierName} lang={lang} onChange={(f) => set("supplierName", f)} />
          <Field id="invoice-field-supplierVat" label={t(lang, "f_vat")} field={data.supplierVat} lang={lang} onChange={(f) => set("supplierVat", f)} />
          <Field id="invoice-field-supplierStreet" label={t(lang, "f_street")} field={data.supplierStreet} lang={lang} onChange={(f) => set("supplierStreet", f)} />
          <div className="invoice-party-postal-grid grid grid-cols-3 gap-2">
            <Field id="invoice-field-supplierPostal" label={t(lang, "f_postal")} field={data.supplierPostal} lang={lang} onChange={(f) => set("supplierPostal", f)} />
            <Field id="invoice-field-supplierCity" label={t(lang, "f_city")} field={data.supplierCity} lang={lang} onChange={(f) => set("supplierCity", f)} />
            <Field id="invoice-field-supplierCountry" label={t(lang, "f_country")} field={data.supplierCountry} lang={lang} onChange={(f) => set("supplierCountry", f)} />
          </div>
        </section>
        <section className="grid gap-3 rounded-xl border border-border bg-elevated p-4">
          <h3 className="text-sm font-medium">{t(lang, "customer")}</h3>
          <Field id="invoice-field-customerName" label={t(lang, "f_name")} field={data.customerName} lang={lang} onChange={(f) => set("customerName", f)} />
          <Field id="invoice-field-customerVat" label={t(lang, "f_vat")} field={data.customerVat} lang={lang} onChange={(f) => set("customerVat", f)} />
          <Field id="invoice-field-customerStreet" label={t(lang, "f_street")} field={data.customerStreet} lang={lang} onChange={(f) => set("customerStreet", f)} />
          <div className="grid grid-cols-3 gap-2">
            <Field id="invoice-field-customerPostal" label={t(lang, "f_postal")} field={data.customerPostal} lang={lang} onChange={(f) => set("customerPostal", f)} />
            <Field id="invoice-field-customerCity" label={t(lang, "f_city")} field={data.customerCity} lang={lang} onChange={(f) => set("customerCity", f)} />
            <Field id="invoice-field-customerCountry" label={t(lang, "f_country")} field={data.customerCountry} lang={lang} onChange={(f) => set("customerCountry", f)} />
          </div>
        </section>
      </div>

      <section className="grid gap-3">
        <h3 className="text-sm font-medium">{t(lang, "amounts")}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="invoice-field-netAmount" label={t(lang, "f_net")} field={data.netAmount} lang={lang} onChange={(f) => set("netAmount", f)} />
          <Field id="invoice-field-vatAmount" label={t(lang, "f_vatamt")} field={data.vatAmount} lang={lang} onChange={(f) => set("vatAmount", f)} />
          <Field id="invoice-field-payableAmount" label={t(lang, "f_payable")} field={data.payableAmount} lang={lang} onChange={(f) => set("payableAmount", f)} />
          <Field id="invoice-field-documentAllowanceAmount" label="Document allowance" field={data.documentAllowanceAmount} lang={lang} onChange={(f) => set("documentAllowanceAmount", f)} />
          <Field id="invoice-field-documentAllowanceVatRate" label="Allowance VAT %" field={data.documentAllowanceVatRate} lang={lang} onChange={(f) => set("documentAllowanceVatRate", f)} />
          <Field id="invoice-field-documentChargeAmount" label="Document charge" field={data.documentChargeAmount} lang={lang} onChange={(f) => set("documentChargeAmount", f)} />
          <Field id="invoice-field-documentChargeVatRate" label="Charge VAT %" field={data.documentChargeVatRate} lang={lang} onChange={(f) => set("documentChargeVatRate", f)} />
          <Field id="invoice-field-prepaidAmount" label="Prepaid" field={data.prepaidAmount} lang={lang} onChange={(f) => set("prepaidAmount", f)} />
          <Field id="invoice-field-roundingAmount" label="Rounding" field={data.roundingAmount} lang={lang} onChange={(f) => set("roundingAmount", f)} />
        </div>
      </section>

      <section className="grid gap-3">
        <h3 className="text-sm font-medium">Payment</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="invoice-field-paymentMeansCode" label={t(lang, "f_payment_means")} field={data.paymentMeansCode} lang={lang} onChange={(f) => set("paymentMeansCode", f)} />
          <Field id="invoice-field-paymentAccount" label={t(lang, "f_payment_account")} field={data.paymentAccount} lang={lang} onChange={(f) => set("paymentAccount", f)} />
          <Field id="invoice-field-paymentReference" label={t(lang, "f_payment_ref")} field={data.paymentReference} lang={lang} onChange={(f) => set("paymentReference", f)} />
        </div>
      </section>

      <section id="invoice-lines" className="grid gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">{t(lang, "lines")}</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...data,
                lines: [
                  ...data.lines,
                  { description: "", quantity: "1", unitCode: "C62", unitPrice: "0.00", baseQuantity: "1", vatRate: "21", lineTotal: "0.00", allowanceAmount: "0.00", chargeAmount: "0.00" },
                ],
              })
            }
          >
            <Plus className="size-4" />
            {t(lang, "add_line")}
          </Button>
        </div>
        <div className="grid gap-2">
          {data.lines.map((line, i) => (
            <div
              key={i}
              className={cn("invoice-line-row grid min-w-0 gap-2 rounded-lg border border-border bg-elevated p-3")}
            >
              <Input
                className="invoice-line-description"
                value={line.description}
                placeholder={t(lang, "f_desc")}
                onChange={(e) => setLine(i, { description: e.target.value })}
              />
              <Input value={line.quantity} aria-label={t(lang, "f_qty")} onChange={(e) => setLine(i, { quantity: e.target.value })} />
              <Input value={line.unitCode} aria-label={t(lang, "f_unit_code")} onChange={(e) => setLine(i, { unitCode: e.target.value.toUpperCase() })} />
              <Input value={line.unitPrice} aria-label={t(lang, "f_unit")} onChange={(e) => setLine(i, { unitPrice: e.target.value })} />
              <Input value={line.baseQuantity} aria-label={t(lang, "f_base_qty")} onChange={(e) => setLine(i, { baseQuantity: e.target.value })} />
              <Input value={line.vatRate} aria-label={t(lang, "f_rate")} onChange={(e) => setLine(i, { vatRate: e.target.value })} />
              <Input value={line.lineTotal} aria-label={t(lang, "f_line")} onChange={(e) => setLine(i, { lineTotal: e.target.value })} />
              <button
                type="button"
                className="invoice-line-remove grid size-11 place-items-center text-muted hover:text-danger"
                onClick={() => onChange({ ...data, lines: data.lines.filter((_, idx) => idx !== i) })}
                aria-label="Remove line"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
