import type { InvoiceData, ValidationResult } from "@/lib/peppol/types";

export type ReadinessArea = "identity" | "parties" | "payment" | "amounts" | "lines" | "validation";

export type ReadinessItem = {
  area: ReadinessArea;
  label: string;
  complete: boolean;
  detail: string;
};

export type ReadinessSummary = {
  ready: boolean;
  score: number;
  completed: number;
  total: number;
  nextAction: string;
  items: ReadinessItem[];
};

function present(value: string): boolean {
  return value.trim().length > 0;
}

export function buildReadinessSummary(data: InvoiceData, validation: ValidationResult): ReadinessSummary {
  const items: ReadinessItem[] = [
    {
      area: "identity",
      label: "Invoice identity",
      complete: present(data.invoiceNumber.value) && present(data.issueDate.value) && present(data.currency.value),
      detail: "Invoice number, issue date and currency are identified.",
    },
    {
      area: "parties",
      label: "Supplier & customer",
      complete: present(data.supplierName.value) && present(data.customerName.value) && present(data.supplierCountry.value) && present(data.customerCountry.value),
      detail: "Both trading parties have the minimum identity information needed for the document.",
    },
    {
      area: "payment",
      label: "Payment details",
      complete: present(data.paymentAccount.value) || present(data.paymentReference.value),
      detail: "A payment account or payment reference is available when supplied by the invoice.",
    },
    {
      area: "amounts",
      label: "Tax & totals",
      complete: present(data.netAmount.value) && present(data.vatAmount.value) && present(data.payableAmount.value),
      detail: "Net, VAT and payable totals are populated.",
    },
    {
      area: "lines",
      label: "Invoice lines",
      complete: data.lines.length > 0 && data.lines.every((line) => present(line.description) && present(line.lineTotal)),
      detail: "At least one invoice line has a description and line total.",
    },
    {
      area: "validation",
      label: "Peppol validation",
      complete: validation.ok,
      detail: validation.ok
        ? validation.issues.some((issue) => issue.severity === "warning")
          ? `No blocking errors. ${validation.issues.filter((issue) => issue.severity === "warning").length} readiness warning(s) remain${validation.issues.some((issue) => issue.code === "PEPPOL-COMMON-R062") ? ", including PEPPOL-COMMON-R062 Belgian enterprise/VAT mod-97" : ""}.`
          : "No blocking validation errors remain."
        : `${validation.issues.filter((issue) => issue.severity === "error").length} blocking validation issue(s) remain.`,
    },
  ];

  const completed = items.filter((item) => item.complete).length;
  const score = Math.round((completed / items.length) * 100);
  const firstIncomplete = items.find((item) => !item.complete);
  const nextAction = validation.ok
    ? validation.issues.some((issue) => issue.code === "PEPPOL-COMMON-R062")
      ? "Review the R062 Belgian enterprise/VAT warning, then convert the invoice."
      : "Review the extracted fields, then convert the invoice."
    : firstIncomplete?.area === "validation"
      ? "Fix the blocking validation issues, then validate again."
      : `Complete ${firstIncomplete?.label.toLowerCase() ?? "the remaining invoice details"}.`;

  return { ready: validation.ok, score, completed, total: items.length, nextAction, items };
}
