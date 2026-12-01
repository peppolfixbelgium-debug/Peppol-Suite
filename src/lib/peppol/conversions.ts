import { incrementPreviewDemoUsage, isPreviewDemoActive } from "@/lib/preview-demo";

export type ConversionRow = {
  id: string;
  invoice_id: string;
  supplier: string;
  customer: string;
  total: string;
  currency: string;
  status: string;
  issue_count?: number;
  issues?: string;
  created_at: string;
};

const DEMO_CONVERSIONS_KEY = "peppol-suite-preview-demo-conversions";

function defaultDemoConversions(): ConversionRow[] {
  return [
    { id: "demo-conv-148", invoice_id: "BE-2026-0148", supplier: "Northline Studio BV", customer: "Example Customer BV", total: "774.40", currency: "EUR", status: "ok", issue_count: 0, created_at: "2026-12-01T09:18:00.000Z" },
    { id: "demo-conv-147", invoice_id: "INV-2026-0147", supplier: "Asteria Consulting BV", customer: "Mosaic Retail BV", total: "1260.00", currency: "EUR", status: "ok", issue_count: 0, created_at: "2026-11-30T15:42:00.000Z" },
    { id: "demo-conv-146", invoice_id: "DS-2026-146", supplier: "Delta Office Services BV", customer: "Orion Logistics NV", total: "345.00", currency: "EUR", status: "issues", issue_count: 2, issues: "Buyer endpoint missing; VAT category needs review", created_at: "2026-11-30T11:05:00.000Z" },
    { id: "demo-conv-145", invoice_id: "BE-2026-0145", supplier: "Northline Studio BV", customer: "Asteria Consulting BV", total: "915.75", currency: "EUR", status: "ok", issue_count: 0, created_at: "2026-11-29T13:26:00.000Z" },
    { id: "demo-conv-144", invoice_id: "INV-2026-144", supplier: "Mosaic Retail BV", customer: "Delta Office Services BV", total: "2180.00", currency: "EUR", status: "issues", issue_count: 1, issues: "Payment means information incomplete", created_at: "2026-11-28T10:14:00.000Z" },
    { id: "demo-conv-143", invoice_id: "NL-2026-043", supplier: "Northline Studio BV", customer: "Orion Logistics NV", total: "640.80", currency: "EUR", status: "ok", issue_count: 0, created_at: "2026-11-27T16:09:00.000Z" },
    { id: "demo-conv-142", invoice_id: "AS-2026-142", supplier: "Asteria Consulting BV", customer: "Example Customer BV", total: "1525.00", currency: "EUR", status: "ok", issue_count: 0, created_at: "2026-11-26T08:51:00.000Z" },
  ];
}

function readDemoConversions(): ConversionRow[] {
  try {
    const raw = window.localStorage.getItem(DEMO_CONVERSIONS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed as ConversionRow[] : [];
    }
    const seeded = defaultDemoConversions();
    window.localStorage.setItem(DEMO_CONVERSIONS_KEY, JSON.stringify(seeded));
    return seeded;
  } catch {
    return defaultDemoConversions();
  }
}

function writeDemoConversions(rows: ConversionRow[]): void {
  try { window.localStorage.setItem(DEMO_CONVERSIONS_KEY, JSON.stringify(rows)); } catch {
    // All demo activity is best-effort browser-local preview data.
  }
}

function saveDemoConversion(data: Omit<ConversionRow, "id" | "created_at">, kind: "conversion" | "bulk"): ConversionRow {
  const row: ConversionRow = {
    ...data,
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `demo-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  writeDemoConversions([row, ...readDemoConversions()]);
  incrementPreviewDemoUsage(kind);
  return row;
}

export async function listConversions(): Promise<ConversionRow[]> {
  if (isPreviewDemoActive()) return readDemoConversions();
  const response = await fetch("/api/conversions", { credentials: "include" });
  if (!response.ok) throw new Error("Unable to load conversion history.");
  const data = await response.json() as { conversions: ConversionRow[] };
  return Array.isArray(data.conversions) ? data.conversions : [];
}

export async function deleteConversionHistory(): Promise<number> {
  if (isPreviewDemoActive()) { const previous = readDemoConversions(); writeDemoConversions([]); return previous.length; }
  const response = await fetch("/api/conversions", { method: "DELETE", credentials: "include" });
  const result = await response.json().catch(() => ({})) as { deletedCount?: number; error?: string };
  if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Unable to delete conversion history.");
  return Number(result.deletedCount ?? 0);
}

export async function saveConversion(_userId: string, data: Omit<ConversionRow, "id" | "created_at">): Promise<ConversionRow> {
  if (isPreviewDemoActive()) return saveDemoConversion(data, "conversion");
  const response = await fetch("/api/conversions", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, kind: "conversion", issue_count: data.issue_count ?? 0 }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Unable to save conversion.");
  return result.conversion as ConversionRow;
}

export async function saveBulkConversion(_userId: string, data: Omit<ConversionRow, "id" | "created_at">): Promise<ConversionRow> {
  if (isPreviewDemoActive()) return saveDemoConversion(data, "bulk");
  const response = await fetch("/api/conversions", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, kind: "bulk", issue_count: data.issue_count ?? 0 }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Monthly bulk document limit reached.");
  return result.conversion as ConversionRow;
}
