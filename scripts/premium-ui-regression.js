import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const styles = read("src/styles.css");
const shell = read("src/components/shell.tsx");
const dashboard = read("src/routes/dashboard.tsx");
const crm = read("src/routes/crm.tsx");
const converter = read("src/routes/converter.tsx");
const home = read("src/routes/index.tsx");
const bulk = read("src/routes/bulk.tsx");
const pricing = read("src/routes/pricing.tsx");
const quota = read("src/lib/peppol/quota.ts");
const resetPassword = read("src/routes/reset-password.tsx");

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
assert.ok(!crm.includes("crm-metric-rail"), "CRM metrics must not imply progress with decorative rails");
assert.ok(dashboard.includes("page-section-nav") && dashboard.includes('id="usage"'), "Account page section navigation missing");
assert.ok(dashboard.includes("Administrator test mode") && dashboard.includes("usage?.adminTestMode"), "Admin test allowance must be identified in account usage");
assert.ok(converter.includes("Admin test mode") && converter.includes("quota.adminTestMode"), "Admin test allowance must be identified in converter");
assert.ok(bulk.includes("bulk-dropzone") && bulk.includes("quota.adminTestMode"), "Bulk upload workspace/admin quota context missing");
assert.ok(quota.includes("adminTestMode: true"), "Quota display metadata must preserve the server-provided admin test flag");

for (const token of [".pricing-page", ".pricing-launch-note", ".pricing-interval-toggle", ".pricing-grid", ".pricing-card.is-popular", ".pricing-card-features li::before", "@media (prefers-reduced-motion: reduce)"]) {
  assert.ok(styles.includes(token), `Missing pricing/accessibility polish token: ${token}`);
}
for (const token of ["className=\"page-frame pricing-page\"", "className=\"pricing-grid mt-8\"", "className={cn(\"pricing-card\"", "role=\"group\"", "PRICING.tiers.map", "const loginPath = tier.id === \"free\" ? \"/converter\" : `/login?plan=${tier.id}&interval=${interval}`;"]) {
  assert.ok(pricing.includes(token), `Pricing UI/plan routing regression: ${token}`);
}

const login = read("src/routes/login.tsx");
for (const token of [".auth-page", ".auth-card", ".auth-provider-actions", ".auth-feedback", ".auth-security-note", "@media (max-width:600px)"]) {
  assert.ok(styles.includes(token), `Missing authentication responsive/accessibility style: ${token}`);
}
for (const token of ['className="page-frame auth-page"', 'className="auth-card"', 'autoComplete="email"', 'autoComplete={mode === "up" ? "new-password" : "current-password"}', 'role={error === authCopy[lang].accountCreated ? "status" : "alert"}', 'window.location.href = "/api/auth/oauth/google/start"', 'window.location.href = "/api/auth/oauth/microsoft/start"']) {
  assert.ok(login.includes(token), `Login UI/auth integration regression: ${token}`);
}

for (const token of ['className="page-frame auth-page"', 'className="auth-card"', 'autoComplete="email"', 'autoComplete="new-password"', 'role="alert"', 'role="status"', 'Link to="/login"']) {
  assert.ok(resetPassword.includes(token), "Password reset UI/accessibility regression: " + token);
}
assert.ok(resetPassword.includes('post("password-reset/request"'), "Password reset request endpoint must remain unchanged");
assert.ok(resetPassword.includes('post("password-reset/complete"'), "Password reset completion endpoint must remain unchanged");
console.log("PREMIUM UI REGRESSION PASS");
