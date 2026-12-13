import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const dashboard = readFileSync("src/routes/dashboard.tsx", "utf8");
const panel = readFileSync("src/components/api-keys-panel.tsx", "utf8");
const copy = readFileSync("src/lib/peppol/page-copy.ts", "utf8");
const styles = readFileSync("src/styles.css", "utf8");

// Tabs: all six, accessible tab pattern, hash deep-linking + legacy anchors.
for (const tab of ["overview", "history", "usage-plan", "clients-review", "api-keys", "settings"]) {
  assert.ok(dashboard.includes(`id: "${tab}"`), `dashboard tab missing: ${tab}`);
  assert.ok(dashboard.includes(`dashboard-panel-${tab}`), `dashboard panel missing: ${tab}`);
}
for (const needle of ['role="tablist"', 'role="tab"', 'role="tabpanel"', "aria-selected", "aria-controls",
  "ArrowRight", "ArrowLeft", "tabFromHash", "LEGACY_HASH_TABS", '"firm-queue": "clients-review"',
  "<ActivationChecklist />", 'fetch("/api/usage"', 'id="usage"', 'id="history"', 'id="firm-queue"']) {
  assert.ok(dashboard.includes(needle), `dashboard missing ${needle}`);
}
assert.ok(styles.includes(".dashboard-tabs"), "dashboard tab styles missing");

// API keys UI talks only to the existing plan-gated endpoint, with its contract.
assert.ok(panel.includes('fetch("/api/api-keys", { credentials: "include" })'), "GET /api/api-keys missing");
assert.ok(panel.includes('method: "POST"') && panel.includes("expiresAt"), "POST create missing");
assert.ok(panel.includes('method: "DELETE"') && panel.includes("JSON.stringify({ id })"), "DELETE revoke missing");
for (const field of ["key_prefix", "created_at", "last_used_at", "expires_at", "revoked_at"]) {
  assert.ok(panel.includes(field), `api key field not rendered: ${field}`);
}
// Plan gate mirrors the server (Business api_access or admin) and 403 is handled.
assert.ok(dashboard.includes('user?.planId === "business" || user?.role === "admin"'), "client plan gate missing");
assert.ok(panel.includes("response.status === 403") && panel.includes("setPlanGated(true)"), "403 plan-gate handling missing");
assert.ok(panel.includes('to="/pricing"'), "upgrade CTA missing");
// Secret hygiene: shown once, copyable, cleared on dismiss, never logged/persisted.
assert.ok(panel.includes("navigator.clipboard.writeText"), "copy secret missing");
assert.ok(panel.includes("setNewSecret(null)"), "secret not cleared on dismiss");
assert.ok(!/console\./.test(panel), "api keys panel must not log (secret hygiene)");
assert.ok(!/localStorage|sessionStorage/.test(panel), "secret must never be persisted");
assert.ok(!/console\.[a-z]+\([^)]*secret/i.test(dashboard), "dashboard must not log secrets");

// Localized copy for tabs + API keys in all three languages.
for (const key of ["tab_overview", "tab_usage_plan", "tab_clients_review", "tab_api_keys", "tab_settings",
  "api_title", "api_gate_title", "api_secret_title", "api_revoke_confirm", "api_error_plan"]) {
  const occurrences = copy.split(`${key}:`).length - 1;
  assert.equal(occurrences, 3, `${key} must exist in en/fr/nl (found ${occurrences})`);
}

console.log("dashboard-tabs-api-keys-regression: PASS");
