import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const styles = read("src/styles.css");
const shell = read("src/components/shell.tsx");
const dashboard = read("src/routes/dashboard.tsx");
const crm = read("src/routes/crm.tsx");
const converter = read("src/routes/converter.tsx");
const home = read("src/routes/index.tsx");

for (const token of [
  "--bg: #090d18;",
  "--accent: #8290ff;",
  "--bg: #f4f5fb;",
  "--accent: #4c5cff;",
  ".app-shell",
  ".dashboard-hero",
  ".account-grid",
  ".crm-stats",
  ".crm-detail-panel.is-mobile-visible",
  ".footer-grid",
  ".footer-logo.brand-logo-light { display:block; }",
  ".footer-logo.brand-logo-dark { display:none; }",
  ".dark .footer-logo.brand-logo-light { display:none; }",
  ".dark .footer-logo.brand-logo-dark { display:block; }",
  ".workflow-progress",
]) {
  assert.ok(styles.includes(token), `Missing premium UI token or layout style: ${token}`);
}
for (const asset of ['src="/logo.svg"', 'src="/logo-dark.svg"', "app-footer", "footer-logo"]) {
  assert.ok(shell.includes(asset), `Missing branded header/footer asset or treatment: ${asset}`);
}
assert.ok(dashboard.includes('className="dashboard-hero"'), "Account dashboard hero missing");
assert.ok(dashboard.includes("className=\"account-grid\""), "Account profile/subscription layout missing");
assert.ok(dashboard.includes("className=\"usage-meter-card\"") || dashboard.includes("usage-meter-card"), "Usage meter card missing");
assert.ok(dashboard.includes('fetch("/api/usage"'), "Existing account usage integration must remain");
assert.ok(crm.includes("/api/admin/crm"), "CRM API endpoint must remain unchanged");
assert.ok(crm.includes("is-mobile-hidden") && crm.includes("is-mobile-visible"), "CRM mobile list/detail transition is missing");
assert.ok(crm.includes("Activity history"), "CRM activity history remains available");
assert.ok(converter.includes("workflow-progress"), "Converter progress presentation missing");
assert.ok(converter.includes("consumeAnonymousQuota()") && converter.includes("saveConversion(user.id"), "Existing converter quota/history operations must remain");
assert.ok(home.includes("hero-mobile-visual"), "Responsive invoice preview missing");
console.log("PREMIUM UI REGRESSION PASS");
