import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const styles = read("src/styles.css");
const shell = read("src/components/shell.tsx");
const dashboard = read("src/routes/dashboard.tsx");
const crm = read("src/routes/crm.tsx");
const converter = read("src/routes/converter.tsx");
const invoiceForm = read("src/components/invoice-form.tsx");
const home = read("src/routes/index.tsx");
const bulk = read("src/routes/bulk.tsx");
const pricing = read("src/routes/pricing.tsx");
const quota = read("src/lib/peppol/quota.ts");
const resetPassword = read("src/routes/reset-password.tsx");
const authStory = read("src/components/auth-story.tsx");

for (const token of [
  "--bg: #0a1119;",
  "--accent: #83a1ff;",
  "--bg: #f7f7f3;",
  "--accent: #315ee8;",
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
for (const token of [".auth-page", ".auth-layout", ".auth-card", ".auth-story", ".auth-product-preview", ".auth-flow-grid", ".auth-story-points", ".auth-google-mark", ".auth-provider-actions", ".auth-feedback", ".auth-security-note", "@media (max-width:600px)", "@media (max-width:900px)"]) {
  assert.ok(styles.includes(token), `Missing authentication responsive/accessibility style: ${token}`);
}
for (const token of ['className="page-frame auth-page"', 'className="auth-layout"', 'AuthStory lang={lang}', 'className="auth-card"', 'auth-google-mark', 'auth-microsoft-mark', 'autoComplete="email"', 'autoComplete={mode === "up" ? "new-password" : "current-password"}', 'role={error === authCopy[lang].accountCreated ? "status" : "alert"}', 'window.location.href = "/api/auth/oauth/google/start"', 'window.location.href = "/api/auth/oauth/microsoft/start"']) {
  assert.ok(login.includes(token), `Login UI/auth integration regression: ${token}`);
}

for (const token of ['className="page-frame auth-page"', 'className="auth-layout"', 'AuthStory lang={lang}', 'className="auth-card"', 'autoComplete="email"', 'autoComplete="new-password"', 'role="alert"', 'role="status"', 'Link to="/login"']) {
  assert.ok(resetPassword.includes(token), "Password reset UI/accessibility regression: " + token);
}
assert.ok(resetPassword.includes('post("password-reset/request"'), "Password reset request endpoint must remain unchanged");
assert.ok(resetPassword.includes('post("password-reset/complete"'), "Password reset completion endpoint must remain unchanged");
assert.ok(resetPassword.includes("fallbackMessage: string"), "Password reset should surface a localized fallback when the API response is not JSON");
assert.ok(resetPassword.includes("We could not complete that request just now."), "Password reset fallback should be actionable, not a generic Request failed message");
for (const phrase of ["BELGIAN E-INVOICING WORKSPACE", "Move from invoice files", "PDF · stays in browser", "Peppol UBL XML", "Single-file privacy"]) {
  assert.ok(authStory.includes(phrase), "Missing auth product-story content: " + phrase);
}
assert.ok(styles.includes(".auth-page {\n  display:block;\n  min-height:0;"), "Auth page should not leave a viewport-sized blank gap above the footer");
assert.ok(home.includes("home-workspace-preview") && home.includes("home-document-preview") && home.includes("home-xml-preview"), "Landing page needs a composed invoice-to-UBL split-view preview");
for (const token of [".home-workspace-preview", ".home-document-preview", ".home-xml-preview", ".converter-workspace", ".pdf-paper-stage", ".pdf-empty-state", ".bulk-hero-flow", ".bulk-progress-track", ".bulk-file-row", "@media (min-width:1024px)"]) {
  assert.ok(styles.includes(token), "Missing premium workspace / responsiveness style: " + token);
}
assert.ok(converter.includes("converter-workspace") && converter.includes("pdf-paper-stage") && converter.includes("pdf-upload-target"), "Converter must provide a designed PDF source panel beside fields and XML");
assert.ok(converter.includes("aria-pressed={tab === id}") && converter.includes("data-active={String(tab === id)}"), "Mobile converter panel selection must be exposed accessibly");
assert.ok(converter.includes("id=\"converter-source-panel\"") && converter.includes("id=\"converter-fields-panel\"") && converter.includes("id=\"converter-xml-panel\""), "Mobile panel controls must point to their corresponding workspace regions");
assert.ok(converter.includes("consumeAnonymousQuota()") && converter.includes("saveConversion(user.id"), "Converter quota and history operations must remain unchanged");
assert.ok(bulk.includes("bulk-hero-flow") && bulk.includes("bulk-file-list") && bulk.includes("bulk-progress-track"), "Bulk workspace needs a workflow overview, batch queue and progress indicator");
assert.ok(bulk.includes("onDrop=") && bulk.includes("setBatchProgress({ current: index + 1"), "Bulk workspace must support dropping files and report processing progress");
assert.ok(bulk.includes("saveBulkConversion(user.id") && bulk.includes("zipAll()") && bulk.includes("downloadReport"), "Bulk save, ZIP export and report actions must remain wired");
assert.ok(styles.includes('--font-display: "Fraunces", Georgia, serif;') && styles.includes("--accent: #315ee8;") && styles.includes("--accent: #83a1ff;"), "Premium editorial typography and light/dark brand palette must be present");
assert.ok(home.includes("<span className=\"home-document-stamp\">DEMO</span>"), "Marketing preview should clearly mark its invoice as demo data");

assert.ok(!converter.includes("max-h-[80vh] overflow-auto"), "Invoice editor should use natural page scrolling");
assert.ok(styles.includes(".converter-fields-panel{max-height:none;overflow:visible}"), "Invoice editor should follow natural page scrolling");
assert.ok(styles.includes("minmax(23rem,1.12fr)"), "Desktop converter should reserve enough width for invoice fields");
assert.ok(styles.includes(".converter-xml-panel pre{min-height:34rem;"), "XML output should have a generous reading area");
assert.ok(styles.includes("--ok: #1678a5;") && styles.includes("--ok: #67c8ef;"), "Success states should use the cool blue family, not green branding");
assert.ok(styles.includes(".converter-mobile-tabs button[data-active=\"true\"]"), "Mobile converter controls need a clear selected state");
assert.ok(styles.includes("linear-gradient(90deg,#638bff,#a48aff)"), "Batch progress should follow the blue-violet product palette");
assert.ok(!styles.includes("#4b9b90") && !styles.includes("#2b7e6e"), "Converter source/privacy surfaces must not reintroduce green/teal branding");

for (const token of [".app-header-inner", ".app-primary-nav", ".app-header-actions", ".app-nav-divider", "grid-template-rows:4.15rem 2.8rem"]) {
  assert.ok(styles.includes(token), "Missing responsive navigation style: " + token);
}
for (const token of ['className="app-header-inner', 'className="app-primary-nav', 'className="app-header-actions', 'aria-label="Primary navigation"', 'to="/command-center"', 'to="/crm"']) {
  assert.ok(shell.includes(token), "Desktop navigation regression: " + token);
}
for (const token of ["invoice-line-row", "invoice-line-description", "invoice-line-remove", "invoice-party-grid", "invoice-party-postal-grid"]) {
  assert.ok(invoiceForm.includes(token), "Missing responsive invoice form structure: " + token);
}
assert.ok(!invoiceForm.includes("md:grid-cols-[1fr_65px_70px_90px_70px_90px_90px_40px]"), "Invoice line editor must not use fixed widths that force horizontal scrolling");
for (const token of [".invoice-line-row {", ".invoice-line-row .invoice-line-description", "grid-template-columns:repeat(4,minmax(0,1fr))", "@media (min-width:1280px) and (max-width:1450px)"]) {
  assert.ok(styles.includes(token), "Missing responsive invoice line-item style: " + token);
}

console.log("PREMIUM UI REGRESSION PASS");
