import assert from "node:assert/strict";
import fs from "node:fs";

const dashboard = fs.readFileSync("src/routes/dashboard.tsx", "utf8");

const requiredSignals = [
  ["authenticated conversion history source", "listConversions"],
  ["client/customer context", "clientFilter"],
  ["customer selector", "customers.map"],
  ["review queue", "REVIEW QUEUE"],
  ["repeat-use workflow", "Repeat-use review queue"],
  ["needs-review state", 'status !== "ok"'],
  ["successful state", 'status === "ok"'],
  ["single conversion action", 'to="/converter"'],
  ["bulk processing action", 'to="/bulk"'],
];

for (const [name, signal] of requiredSignals) {
  assert.ok(dashboard.includes(signal), `accountant workflow regression: missing ${name}`);
}

assert.ok(dashboard.includes("FirmWorkspace"), "accountant workflow regression: firm workspace surface missing");
assert.ok(dashboard.includes("AccountantWorkflow"), "accountant workflow regression: accountant workflow surface missing");
assert.ok(dashboard.includes("queueSearch"), "accountant workflow regression: review queue search missing");
assert.ok(dashboard.includes("queueFilter"), "accountant workflow regression: review queue status filter missing");

const workspace = fs.readFileSync("src/components/accountant-workflow.tsx", "utf8");
assert.ok(workspace.includes("useAuth"), "accountant workflow regression: authenticated workspace missing");
assert.ok(workspace.includes("`${CLIENTS_KEY}:${user.id}`"), "accountant workflow regression: client labels are not user-scoped");
assert.ok(workspace.includes("localStorage.setItem(storageKey"), "accountant workflow regression: scoped persistence write missing");
assert.ok(workspace.includes("loadClients(storageKey)"), "accountant workflow regression: scoped persistence read missing");
assert.ok(
  workspace.includes("typeof item === \"string\" && Boolean(item.trim())"),
  "accountant workflow regression: client-label type guard must return a boolean predicate",
);

console.log(`ACCOUNTANT WORKFLOW PASS: ${requiredSignals.length + 5} workflow guards`);
