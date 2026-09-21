import type { ConversionRow } from "@/lib/peppol/conversions";

export type ReviewFilter = "all" | "ready" | "needs-review";

export function buildReviewQueue(rows: ConversionRow[], filter: ReviewFilter = "all"): ConversionRow[] {
  const sorted = [...rows].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  if (filter === "ready") return sorted.filter((row) => row.status === "ok");
  if (filter === "needs-review") return sorted.filter((row) => row.status !== "ok");
  return sorted;
}
