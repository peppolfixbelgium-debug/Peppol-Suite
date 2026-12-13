import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const converter = read("src/routes/converter.tsx");
const dashboard = read("src/routes/dashboard.tsx");
const pricing = read("src/routes/pricing.tsx");
const login = read("src/routes/login.tsx");
const shell = read("src/components/shell.tsx");
const invoiceForm = read("src/components/invoice-form.tsx");
const issuesList = read("src/components/issues-list.tsx");
const pageCopy = read("src/lib/peppol/page-copy.ts");
const validate = read("src/lib/peppol/validate.ts");
const hook = read("src/components/use-modal-dialog.ts");

// --- No remaining hard-coded English UI in the swept surfaces ---
const forbidden = [
  [converter, 'aria-label="Client confirmation"'],
  [converter, '"PDF loaded" : "Awaiting PDF"'],
  [converter, "01 / SOURCE DOCUMENT"],
  [converter, 'aria-label={conversionReady ? "Generated UBL XML"'],
  [converter, '"Could not read PDF."'],
  [converter, "setError(extracted.error?.userMessage"],
  [converter, "setError(message)"],
  [dashboard, "return row.status;"],
  [dashboard, "setActionError(error instanceof Error ? error.message"],
  [pricing, '{value === "month" ? t(lang, "pricing_mo")'],
  [login, "setError(e instanceof Error ? e.message"],
  [shell, 'aria-label="Language"'],
  [shell, 'aria-label="Peppol Suite home"'],
  [shell, 'aria-label="Primary navigation"'],
  [shell, 'aria-label="Toggle theme"'],
  [shell, 'aria-label="Menu"'],
  [shell, ">Skip to content</a>"],
  [shell, ">Command Center</Link>"],
  [shell, ">Internal CRM</Link>"],
  [invoiceForm, ">Document type</span>"],
  [invoiceForm, "380 — Invoice</option>"],
  [invoiceForm, "381 — Credit note</option>"],
];
for (const [source, needle] of forbidden) {
  assert.ok(!source.includes(needle), `Hard-coded English UI remains: ${needle}`);
}

// Dashboard "all" filter label exists in every language (was the raw key).
for (const needle of ['all: "All"', 'all: "Tous"', 'all: "Alle"']) {
  assert.ok(pageCopy.includes(needle), `Missing dashboard copy: ${needle}`);
}

// --- Modal behaviour: trap + Escape + return-focus via the shared hook ---
for (const needle of ['event.key === "Escape"', 'event.key !== "Tab"', "previouslyFocused.focus()", "focusableElements"]) {
  assert.ok(hook.includes(needle), `useModalDialog missing: ${needle}`);
}
const dialogs = [
  [shell, "mode chooser"],
  [converter, "upgrade/client dialogs"],
  [dashboard, "delete-history dialog"],
];
for (const [source, label] of dialogs) {
  assert.ok(source.includes("useModalDialog"), `${label} does not use useModalDialog`);
  assert.ok(source.includes('aria-modal="true"'), `${label} missing aria-modal`);
}
assert.equal((converter.match(/useModalDialog</g) ?? []).length, 2, "converter needs client + upgrade modal hooks");
assert.equal((converter.match(/aria-modal="true"/g) ?? []).length, 2, "converter needs aria-modal on client + upgrade dialogs");

// --- Validation issue copy covers every code the core can emit ---
const codes = new Set();
for (const match of validate.matchAll(/(?:err|warn)\("([A-Z0-9][A-Z0-9/-]*)"/g)) codes.add(match[1]);
for (const match of validate.matchAll(/role === "seller" \? "([A-Z0-9-]+)" : "([A-Z0-9-]+)"/g)) {
  codes.add(match[1]);
  codes.add(match[2]);
}
for (const match of validate.matchAll(/\{ tag: "([A-Za-z]+)"/g)) codes.add(`XML-${match[1]}`);
codes.add("XML-CreditNoteTypeCode");
assert.ok(codes.size > 40, `expected many validation codes, got ${codes.size}`);
for (const code of codes) {
  const covered =
    issuesList.includes(`"${code}":`) ||
    issuesList.includes(`issue.code === "${code}"`) ||
    (code.startsWith("XML-") && issuesList.includes(`${code.slice(4)}:`));
  assert.ok(covered, `No FR/NL issue copy for validation code ${code}`);
}

console.log("i18n-modal-regression: PASS");
