import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomSelect } from "@/components/ui/custom-select";
import type { Confidence, InvoiceData, InvoiceField, InvoiceLine } from "@/lib/peppol/types";
import { t, type Lang } from "@/lib/peppol/i18n";
import { cn } from "@/lib/utils";

// Presentation copy only — extraction, validation and XML generation are untouched.
const formCopy: Record<
  Lang,
  {
    needsReview: (count: number) => string;
    noReview: string;
    reviewHint: string;
    advanced: string;
    advancedHint: string;
    paymentIncluded: string;
    allowance: string;
    allowanceVat: string;
    charge: string;
    chargeVat: string;
    prepaid: string;
    rounding: string;
    payment: string;
    line: string;
    removeLine: string;
    documentType: string;
    jumpHint: string;
    invoiceType: string;
    creditNoteType: string;
  }
> = {
  en: {
    needsReview: (count) => `${count} field${count === 1 ? "" : "s"} need${count === 1 ? "s" : ""} review`,
    noReview: "No fields flagged for review",
    reviewHint: "Only medium/low-confidence fields are flagged. Unflagged fields were read with high confidence — still check the totals before preparing XML.",
    advanced: "Advanced amounts & payment",
    advancedHint: "Allowance, charge, prepaid, rounding and payment details. Open only if this invoice uses them.",
    paymentIncluded: "Payment details were found on this invoice.",
    allowance: "Document allowance",
    allowanceVat: "Allowance VAT %",
    charge: "Document charge",
    chargeVat: "Charge VAT %",
    prepaid: "Prepaid",
    rounding: "Rounding",
    payment: "Payment",
    line: "Line",
    removeLine: "Remove line",
    documentType: "Document type",
    invoiceType: "Invoice",
    creditNoteType: "Credit note",
    jumpHint: "Tap a field to jump straight to it:",
  },
  fr: {
    needsReview: (count) => `${count} champ${count === 1 ? "" : "s"} à vérifier`,
    noReview: "Aucun champ signalé à vérifier",
    reviewHint: "Seuls les champs de confiance moyenne/faible sont signalés. Les autres ont été lus avec une confiance élevée — vérifiez quand même les totaux avant de préparer le XML.",
    advanced: "Montants avancés et paiement",
    advancedHint: "Remise, frais, prépaiement, arrondi et détails de paiement. Ouvrez uniquement si cette facture les utilise.",
    paymentIncluded: "Des détails de paiement ont été trouvés sur cette facture.",
    allowance: "Remise du document",
    allowanceVat: "TVA remise %",
    charge: "Frais du document",
    chargeVat: "TVA frais %",
    prepaid: "Prépayé",
    rounding: "Arrondi",
    payment: "Paiement",
    line: "Ligne",
    removeLine: "Supprimer la ligne",
    documentType: "Type de document",
    invoiceType: "Facture",
    creditNoteType: "Note de crédit",
    jumpHint: "Touchez un champ pour y aller directement :",
  },
  nl: {
    needsReview: (count) => `${count} veld${count === 1 ? "" : "en"} ${count === 1 ? "moet" : "moeten"} worden gecontroleerd`,
    noReview: "Geen velden gemarkeerd voor controle",
    reviewHint: "Alleen velden met gemiddelde/lage betrouwbaarheid zijn gemarkeerd. Ongemarkeerde velden zijn met hoge betrouwbaarheid gelezen — controleer toch de totalen voordat u XML voorbereidt.",
    advanced: "Geavanceerde bedragen & betaling",
    advancedHint: "Korting, toeslag, vooruitbetaling, afronding en betalingsgegevens. Open alleen als deze factuur ze gebruikt.",
    paymentIncluded: "Er zijn betalingsgegevens gevonden op deze factuur.",
    allowance: "Documentkorting",
    allowanceVat: "Btw korting %",
    charge: "Documenttoeslag",
    chargeVat: "Btw toeslag %",
    prepaid: "Vooruitbetaald",
    rounding: "Afronding",
    payment: "Betaling",
    line: "Regel",
    removeLine: "Regel verwijderen",
    documentType: "Documenttype",
    invoiceType: "Factuur",
    creditNoteType: "Creditnota",
    jumpHint: "Tik op een veld om er direct heen te gaan:",
  },
};

function Conf({ c, lang }: { c: Confidence; lang: Lang }) {
  // High-confidence fields stay unflagged so medium/low badges stand out.
  if (c === "high") return null;
  const tone = c === "medium" ? "warn" : "danger";
  const label = c === "medium" ? t(lang, "conf_medium") : t(lang, "conf_low");
  return <Badge tone={tone}>{label}</Badge>;
}

/** A value worth flagging on an optional field: present, and not a zero default. */
function hasMeaningfulValue(field: InvoiceField): boolean {
  const value = field.value.trim();
  return value !== "" && Number(value.replace(",", ".")) !== 0;
}

function Field({
  label,
  field,
  onChange,
  lang,
  type = "text",
  id,
  optional = false,
  onFieldFocus,
}: {
  label: string;
  field: InvoiceField;
  onChange: (next: InvoiceField) => void;
  lang: Lang;
  type?: string;
  id?: string;
  /** Optional fields only get a confidence badge once they carry a meaningful value. */
  optional?: boolean;
  /** Reports focus for field-to-source highlighting; key derives from the field id. */
  onFieldFocus?: (field: { key: string; label: string }) => void;
}) {
  const flagged = !optional || hasMeaningfulValue(field);
  return (
    <label className="grid gap-1" id={id ? `${id}-field` : undefined}>
      <span className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
        {label}
        {flagged ? <Conf c={field.confidence} lang={lang} /> : null}
      </span>
      <Input
        id={id}
        type={type}
        value={field.value}
        onFocus={() => {
          if (id?.startsWith("invoice-field-")) {
            onFieldFocus?.({ key: id.slice("invoice-field-".length), label });
          }
        }}
        onChange={(e) => onChange({ value: e.target.value, confidence: "high" })}
      />
    </label>
  );
}

function LineField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("grid min-w-0 gap-1", className)}>
      <span className="text-[11px] font-medium leading-tight text-muted">{label}</span>
      {children}
    </label>
  );
}

export function InvoiceForm({
  data,
  onChange,
  lang,
  onFieldFocus,
}: {
  data: InvoiceData;
  onChange: (next: InvoiceData) => void;
  lang: Lang;
  /** Optional: notified when a field gains focus, for source highlighting. */
  onFieldFocus?: (field: { key: string; label: string }) => void;
}) {
  const set = <K extends keyof InvoiceData>(key: K, value: InvoiceData[K]) =>
    onChange({ ...data, [key]: value });

  const setLine = (i: number, patch: Partial<InvoiceLine>) => {
    const lines = data.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l));
    onChange({ ...data, lines });
  };

  const copy = formCopy[lang];

  // Count only material medium/low fields: required fields even when empty,
  // optional fields only once they carry a meaningful (non-zero) value.
  // Advanced section: derived open state (material amounts present, or a
  // deep link to an advanced field) with a user override once toggled.
  // No setState-in-effect: the deep-link check is a lazy initializer.
  const [advancedOverride, setAdvancedOverride] = useState<boolean | null>(null);
  const [deepLinkAdvanced] = useState(
    () =>
      typeof window !== "undefined" &&
      /^invoice-field-(documentAllowance|documentCharge|prepaid|rounding|payment)/.test(window.location.hash.slice(1)),
  );
  const setAdvancedOpen = (open: boolean) => setAdvancedOverride(open);
  const requiredKeys = [
    "invoiceNumber", "issueDate", "currency", "supplierName", "supplierVat", "supplierStreet",
    "supplierPostal", "supplierCity", "supplierCountry", "customerName", "customerVat",
    "customerStreet", "customerPostal", "customerCity", "customerCountry",
    "netAmount", "vatAmount", "payableAmount",
  ] as const;
  const optionalKeys = [
    "dueDate", "documentAllowanceAmount", "documentAllowanceVatRate", "documentChargeAmount",
    "documentChargeVatRate", "prepaidAmount", "roundingAmount",
    "paymentMeansCode", "paymentAccount", "paymentReference",
  ] as const;
  const isFlagged = (field: InvoiceField) => field.confidence !== "high";
  const fieldLabels: Record<string, string> = {
    invoiceNumber: t(lang, "f_invoice"), issueDate: t(lang, "f_issue"), dueDate: t(lang, "f_due"),
    currency: t(lang, "f_currency"), buyerReference: t(lang, "f_buyer_ref"), orderReference: t(lang, "f_order_ref"),
    supplierName: `${t(lang, "supplier")} · ${t(lang, "f_name")}`, supplierVat: `${t(lang, "supplier")} · ${t(lang, "f_vat")}`,
    supplierStreet: `${t(lang, "supplier")} · ${t(lang, "f_street")}`, supplierPostal: `${t(lang, "supplier")} · ${t(lang, "f_postal")}`,
    supplierCity: `${t(lang, "supplier")} · ${t(lang, "f_city")}`, supplierCountry: `${t(lang, "supplier")} · ${t(lang, "f_country")}`,
    customerName: `${t(lang, "customer")} · ${t(lang, "f_name")}`, customerVat: `${t(lang, "customer")} · ${t(lang, "f_vat")}`,
    customerStreet: `${t(lang, "customer")} · ${t(lang, "f_street")}`, customerPostal: `${t(lang, "customer")} · ${t(lang, "f_postal")}`,
    customerCity: `${t(lang, "customer")} · ${t(lang, "f_city")}`, customerCountry: `${t(lang, "customer")} · ${t(lang, "f_country")}`,
    netAmount: t(lang, "f_net"), vatAmount: t(lang, "f_vatamt"), payableAmount: t(lang, "f_payable"),
    documentAllowanceAmount: copy.allowance, documentAllowanceVatRate: copy.allowanceVat,
    documentChargeAmount: copy.charge, documentChargeVatRate: copy.chargeVat,
    prepaidAmount: copy.prepaid, roundingAmount: copy.rounding,
    paymentMeansCode: t(lang, "f_payment_means"), paymentAccount: t(lang, "f_payment_account"),
    paymentReference: t(lang, "f_payment_ref"),
  };
  // Flagged fields as jump targets, mirroring the review-count rules below.
  const reviewFields: { key: string; label: string; confidence: Confidence }[] = [];
  const flag = (key: string) => {
    if (reviewFields.some((f) => f.key === key)) return;
    const field = data[key as keyof InvoiceData] as InvoiceField;
    reviewFields.push({ key, label: fieldLabels[key] ?? key, confidence: field.confidence });
  };
  requiredKeys.filter((key) => isFlagged(data[key])).forEach(flag);
  optionalKeys.filter((key) => isFlagged(data[key]) && hasMeaningfulValue(data[key])).forEach(flag);
  // Buyer/order reference: at least one is required, so flag the pair once.
  if (!data.buyerReference.value.trim() && !data.orderReference.value.trim()) flag("buyerReference");
  else if (isFlagged(data.buyerReference) && hasMeaningfulValue(data.buyerReference)) flag("buyerReference");
  else if (isFlagged(data.orderReference) && hasMeaningfulValue(data.orderReference)) flag("orderReference");
  // Allowance/charge VAT rates and the payment account become required in context.
  if (hasMeaningfulValue(data.documentAllowanceAmount) && !data.documentAllowanceVatRate.value.trim()) flag("documentAllowanceVatRate");
  if (hasMeaningfulValue(data.documentChargeAmount) && !data.documentChargeVatRate.value.trim()) flag("documentChargeVatRate");
  if (["30", "58"].includes(data.paymentMeansCode.value.trim()) && !data.paymentAccount.value.trim()) flag("paymentAccount");
  const reviewCount = reviewFields.length;
  const advancedKeys = new Set(["documentAllowanceAmount", "documentAllowanceVatRate", "documentChargeAmount", "documentChargeVatRate", "prepaidAmount", "roundingAmount", "paymentMeansCode", "paymentAccount", "paymentReference"]);
  const jumpToField = (key: string) => {
    if (advancedKeys.has(key)) setAdvancedOpen(true);
    window.setTimeout(() => {
      const el = document.getElementById(`invoice-field-${key}`);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
      el.classList.add("review-jump-flash");
      window.setTimeout(() => el.classList.remove("review-jump-flash"), 1700);
    }, advancedKeys.has(key) ? 80 : 0);
  };

  const hasPaymentDetails = Boolean(
    data.paymentMeansCode.value.trim() || data.paymentAccount.value.trim() || data.paymentReference.value.trim(),
  );
  // Auto-open the advanced section only when amounts that affect the totals
  // are present; payment details alone stay collapsed behind the summary.
  const hasMaterialAdvanced = [
    data.documentAllowanceAmount, data.documentAllowanceVatRate, data.documentChargeAmount,
    data.documentChargeVatRate, data.prepaidAmount, data.roundingAmount,
  ].some(hasMeaningfulValue);
  const advancedOpen = advancedOverride ?? (hasMaterialAdvanced || deepLinkAdvanced);

  return (
    <div className="invoice-form grid gap-6">
      <div
        role="status"
        className={cn(
          "rounded-xl border p-3",
          reviewCount > 0 ? "border-border bg-elevated" : "border-border bg-accent-soft",
        )}
      >
        <p className={cn("text-sm font-semibold", reviewCount > 0 ? "text-warn" : "text-accent")}>
          {reviewCount > 0 ? copy.needsReview(reviewCount) : copy.noReview}
        </p>
        <p className="mt-1 text-xs text-muted">{copy.reviewHint}</p>
        {reviewFields.length > 0 ? (
          <nav aria-label={copy.jumpHint} className="mt-3">
            <p className="text-xs font-medium text-muted">{copy.jumpHint}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {reviewFields.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  data-review-jump={f.key}
                  onClick={() => jumpToField(f.key)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold",
                    f.confidence === "low"
                      ? "border-danger/40 bg-danger/10 text-danger"
                      : "border-warn/50 bg-warn/15 text-warn hover:bg-warn/25",
                  )}
                >
                  {f.label}
                  <span aria-hidden="true">↓</span>
                </button>
              ))}
            </div>
          </nav>
        ) : null}
      </div>
      <section className="grid gap-3">
        <h3 className="text-sm font-medium">{t(lang, "f_invoice")}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field onFieldFocus={onFieldFocus} id="invoice-field-invoiceNumber" label={t(lang, "f_invoice")} field={data.invoiceNumber} lang={lang} onChange={(f) => set("invoiceNumber", f)} />
          <label className="grid gap-1">
            <span className="text-xs font-medium text-muted">{copy.documentType}</span>
            <CustomSelect
              ariaLabel={copy.documentType}
              triggerClassName="rounded-md"
              value={data.invoiceTypeCode.value}
              onFocus={() => onFieldFocus?.({ key: "invoiceTypeCode", label: "Document type" })}
              onChange={(next) => set("invoiceTypeCode", { value: next, confidence: "high" })}
              options={[
                { value: "380", label: `380 — ${copy.invoiceType}` },
                { value: "381", label: `381 — ${copy.creditNoteType}` },
              ]}
            />
          </label>
          <Field onFieldFocus={onFieldFocus} id="invoice-field-currency" label={t(lang, "f_currency")} field={data.currency} lang={lang} onChange={(f) => set("currency", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-issueDate" label={t(lang, "f_issue")} field={data.issueDate} lang={lang} type="date" onChange={(f) => set("issueDate", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-dueDate" label={t(lang, "f_due")} field={data.dueDate} lang={lang} type="date" optional onChange={(f) => set("dueDate", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-buyerReference" label={t(lang, "f_buyer_ref")} field={data.buyerReference} lang={lang} optional={Boolean(data.buyerReference.value.trim() || data.orderReference.value.trim())} onChange={(f) => set("buyerReference", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-orderReference" label={t(lang, "f_order_ref")} field={data.orderReference} lang={lang} optional onChange={(f) => set("orderReference", f)} />
        </div>
      </section>

      <div className="invoice-party-grid grid gap-6 lg:grid-cols-2">
        <section className="grid gap-3 rounded-xl border border-border bg-elevated p-4">
          <h3 className="text-sm font-medium">{t(lang, "supplier")}</h3>
          <Field onFieldFocus={onFieldFocus} id="invoice-field-supplierName" label={t(lang, "f_name")} field={data.supplierName} lang={lang} onChange={(f) => set("supplierName", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-supplierVat" label={t(lang, "f_vat")} field={data.supplierVat} lang={lang} onChange={(f) => set("supplierVat", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-supplierStreet" label={t(lang, "f_street")} field={data.supplierStreet} lang={lang} onChange={(f) => set("supplierStreet", f)} />
          <div className="invoice-party-postal-grid grid grid-cols-3 gap-2">
            <Field onFieldFocus={onFieldFocus} id="invoice-field-supplierPostal" label={t(lang, "f_postal")} field={data.supplierPostal} lang={lang} onChange={(f) => set("supplierPostal", f)} />
            <Field onFieldFocus={onFieldFocus} id="invoice-field-supplierCity" label={t(lang, "f_city")} field={data.supplierCity} lang={lang} onChange={(f) => set("supplierCity", f)} />
            <Field onFieldFocus={onFieldFocus} id="invoice-field-supplierCountry" label={t(lang, "f_country")} field={data.supplierCountry} lang={lang} onChange={(f) => set("supplierCountry", f)} />
          </div>
        </section>
        <section className="grid gap-3 rounded-xl border border-border bg-elevated p-4">
          <h3 className="text-sm font-medium">{t(lang, "customer")}</h3>
          <Field onFieldFocus={onFieldFocus} id="invoice-field-customerName" label={t(lang, "f_name")} field={data.customerName} lang={lang} onChange={(f) => set("customerName", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-customerVat" label={t(lang, "f_vat")} field={data.customerVat} lang={lang} onChange={(f) => set("customerVat", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-customerStreet" label={t(lang, "f_street")} field={data.customerStreet} lang={lang} onChange={(f) => set("customerStreet", f)} />
          <div className="grid grid-cols-3 gap-2">
            <Field onFieldFocus={onFieldFocus} id="invoice-field-customerPostal" label={t(lang, "f_postal")} field={data.customerPostal} lang={lang} onChange={(f) => set("customerPostal", f)} />
            <Field onFieldFocus={onFieldFocus} id="invoice-field-customerCity" label={t(lang, "f_city")} field={data.customerCity} lang={lang} onChange={(f) => set("customerCity", f)} />
            <Field onFieldFocus={onFieldFocus} id="invoice-field-customerCountry" label={t(lang, "f_country")} field={data.customerCountry} lang={lang} onChange={(f) => set("customerCountry", f)} />
          </div>
        </section>
      </div>

      <section className="grid gap-3">
        <h3 className="text-sm font-medium">{t(lang, "amounts")}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field onFieldFocus={onFieldFocus} id="invoice-field-netAmount" label={t(lang, "f_net")} field={data.netAmount} lang={lang} onChange={(f) => set("netAmount", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-vatAmount" label={t(lang, "f_vatamt")} field={data.vatAmount} lang={lang} onChange={(f) => set("vatAmount", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-payableAmount" label={t(lang, "f_payable")} field={data.payableAmount} lang={lang} onChange={(f) => set("payableAmount", f)} />
        </div>
      </section>

      <details
        className="rounded-xl border border-border bg-elevated p-4"
        open={advancedOpen}
        onToggle={(e) => setAdvancedOpen(e.currentTarget.open)}
      >
        <summary className="cursor-pointer text-sm font-medium">
          {copy.advanced}
          <span className="mt-1 block text-xs font-normal text-muted">
            {copy.advancedHint}
            {hasPaymentDetails ? ` ${copy.paymentIncluded}` : ""}
          </span>
        </summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Field onFieldFocus={onFieldFocus} id="invoice-field-documentAllowanceAmount" label={copy.allowance} field={data.documentAllowanceAmount} lang={lang} optional onChange={(f) => set("documentAllowanceAmount", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-documentAllowanceVatRate" label={copy.allowanceVat} field={data.documentAllowanceVatRate} lang={lang} optional={!hasMeaningfulValue(data.documentAllowanceAmount)} onChange={(f) => set("documentAllowanceVatRate", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-documentChargeAmount" label={copy.charge} field={data.documentChargeAmount} lang={lang} optional onChange={(f) => set("documentChargeAmount", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-documentChargeVatRate" label={copy.chargeVat} field={data.documentChargeVatRate} lang={lang} optional={!hasMeaningfulValue(data.documentChargeAmount)} onChange={(f) => set("documentChargeVatRate", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-prepaidAmount" label={copy.prepaid} field={data.prepaidAmount} lang={lang} optional onChange={(f) => set("prepaidAmount", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-roundingAmount" label={copy.rounding} field={data.roundingAmount} lang={lang} optional onChange={(f) => set("roundingAmount", f)} />
        </div>
        <h3 className="mb-3 mt-5 text-sm font-medium">{copy.payment}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field onFieldFocus={onFieldFocus} id="invoice-field-paymentMeansCode" label={t(lang, "f_payment_means")} field={data.paymentMeansCode} lang={lang} optional onChange={(f) => set("paymentMeansCode", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-paymentAccount" label={t(lang, "f_payment_account")} field={data.paymentAccount} lang={lang} optional={!["30", "58"].includes(data.paymentMeansCode.value.trim())} onChange={(f) => set("paymentAccount", f)} />
          <Field onFieldFocus={onFieldFocus} id="invoice-field-paymentReference" label={t(lang, "f_payment_ref")} field={data.paymentReference} lang={lang} optional onChange={(f) => set("paymentReference", f)} />
        </div>
      </details>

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
              <LineField label={`${copy.line} ${i + 1} · ${t(lang, "f_desc")}`} className="invoice-line-description">
                <Input
                  value={line.description}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:description`, label: `${copy.line} ${i + 1} · ${t(lang, "f_desc")}` })}
                  placeholder={t(lang, "f_desc")}
                  onChange={(e) => setLine(i, { description: e.target.value })}
                />
              </LineField>
              <LineField label={t(lang, "f_qty")}>
                <Input value={line.quantity}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:quantity`, label: `${copy.line} ${i + 1} · ${t(lang, "f_qty")}` })} aria-label={t(lang, "f_qty")} onChange={(e) => setLine(i, { quantity: e.target.value })} />
              </LineField>
              <LineField label={t(lang, "f_unit_code")}>
                <Input value={line.unitCode}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:unitCode`, label: `${copy.line} ${i + 1} · ${t(lang, "f_unit_code")}` })} aria-label={t(lang, "f_unit_code")} onChange={(e) => setLine(i, { unitCode: e.target.value.toUpperCase() })} />
              </LineField>
              <LineField label={t(lang, "f_unit")}>
                <Input value={line.unitPrice}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:unitPrice`, label: `${copy.line} ${i + 1} · ${t(lang, "f_unit")}` })} aria-label={t(lang, "f_unit")} onChange={(e) => setLine(i, { unitPrice: e.target.value })} />
              </LineField>
              <LineField label={t(lang, "f_base_qty")}>
                <Input value={line.baseQuantity}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:baseQuantity`, label: `${copy.line} ${i + 1} · ${t(lang, "f_base_qty")}` })} aria-label={t(lang, "f_base_qty")} onChange={(e) => setLine(i, { baseQuantity: e.target.value })} />
              </LineField>
              <LineField label={t(lang, "f_rate")}>
                <Input value={line.vatRate}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:vatRate`, label: `${copy.line} ${i + 1} · ${t(lang, "f_rate")}` })} aria-label={t(lang, "f_rate")} onChange={(e) => setLine(i, { vatRate: e.target.value })} />
              </LineField>
              <LineField label={t(lang, "f_line")}>
                <Input value={line.lineTotal}
                  onFocus={() => onFieldFocus?.({ key: `line:${i}:lineTotal`, label: `${copy.line} ${i + 1} · ${t(lang, "f_line")}` })} aria-label={t(lang, "f_line")} onChange={(e) => setLine(i, { lineTotal: e.target.value })} />
              </LineField>
              <button
                type="button"
                className="invoice-line-remove grid size-11 place-items-center self-end text-muted hover:text-danger"
                onClick={() => onChange({ ...data, lines: data.lines.filter((_, idx) => idx !== i) })}
                aria-label={`${copy.removeLine} ${i + 1}`}
                title={`${copy.removeLine} ${i + 1}`}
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
