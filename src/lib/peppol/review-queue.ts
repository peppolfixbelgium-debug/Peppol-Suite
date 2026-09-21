export type ReviewStatus = "ready" | "issues";

export type ReviewItem = {
  id: string;
  invoiceId: string;
  supplier: string;
  customer: string;
  status: ReviewStatus;
  issueCount: number;
};

export type ReviewFilter = "all" | ReviewStatus;

export function buildReviewQueue(rows: ReviewItem[], filter: ReviewFilter = "all"): ReviewItem[] {
  if (filter === "all") return rows;
  return rows.filter((row) => row.status === filter);
}

export function reviewQueueSummary(rows: ReviewItem[]) {
  return {
    total: rows.length,
    ready: rows.filter((row) => row.status === "ready").length,
    issues: rows.filter((row) => row.status === "issues").length,
  };
}
