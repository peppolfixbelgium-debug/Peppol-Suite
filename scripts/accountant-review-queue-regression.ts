import assert from "node:assert/strict";
import { buildReviewQueue } from "../src/lib/peppol/review-queue";

const rows = [
  { id:"1", invoice_id:"INV-1", supplier:"A", customer:"Client A", total:"100", currency:"EUR", status:"ok", issue_count:0, created_at:"2026-09-20T10:00:00Z" },
  { id:"2", invoice_id:"INV-2", supplier:"B", customer:"Client B", total:"200", currency:"EUR", status:"issues", issue_count:2, created_at:"2026-09-21T10:00:00Z" },
  { id:"3", invoice_id:"INV-3", supplier:"C", customer:"Client C", total:"300", currency:"EUR", status:"ok", issue_count:0, created_at:"2026-09-19T10:00:00Z" },
];

assert.deepEqual(buildReviewQueue(rows, "all").map((row) => row.invoice_id), ["INV-2","INV-1","INV-3"]);
assert.deepEqual(buildReviewQueue(rows, "needs-review").map((row) => row.invoice_id), ["INV-2"]);
assert.deepEqual(buildReviewQueue(rows, "ready").map((row) => row.invoice_id), ["INV-1","INV-3"]);
console.log("ACCOUNTANT REVIEW QUEUE PASS: sorting and status triage");
