import assert from "node:assert/strict";
import { buildReviewQueue, reviewQueueSummary, type ReviewItem } from "@/lib/peppol/review-queue";

const rows: ReviewItem[] = [
  { id: "1", invoiceId: "INV-READY", supplier: "Supplier A", customer: "Client A", status: "ready", issueCount: 0 },
  { id: "2", invoiceId: "INV-ISSUE", supplier: "Supplier B", customer: "Client B", status: "issues", issueCount: 2 },
  { id: "3", invoiceId: "INV-ISSUE-2", supplier: "Supplier C", customer: "Client A", status: "issues", issueCount: 1 },
];

assert.equal(buildReviewQueue(rows).length, 3, "all filter should preserve every row");
assert.deepEqual(buildReviewQueue(rows, "ready").map((row) => row.invoiceId), ["INV-READY"], "ready filter");
assert.deepEqual(buildReviewQueue(rows, "issues").map((row) => row.invoiceId), ["INV-ISSUE", "INV-ISSUE-2"], "issues filter");
assert.deepEqual(reviewQueueSummary(rows), { total: 3, ready: 1, issues: 2 }, "queue summary");
assert.deepEqual(reviewQueueSummary([]), { total: 0, ready: 0, issues: 0 }, "empty queue summary");

console.log("REVIEW QUEUE PASS: filtering and summary semantics");
