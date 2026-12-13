import { readFileSync } from "node:fs";

const copy = readFileSync("src/lib/peppol/page-copy.ts", "utf8");
const dashboard = readFileSync("src/routes/dashboard.tsx", "utf8");

const requiredCopy = [
  ["en", "member: \"User\"", "English member label"],
  ["fr", "member: \"Utilisateur\"", "French member label"],
  ["nl", "member: \"Gebruiker\"", "Dutch member label"],
  ["en", "month: \"month\"", "English month label"],
  ["fr", "month: \"mois\"", "French month label"],
  ["nl", "month: \"maand\"", "Dutch month label"],
  ["en", "invoice: \"Invoice\"", "English invoice heading"],
  ["fr", "invoice: \"Facture\"", "French invoice heading"],
  ["nl", "invoice: \"Factuur\"", "Dutch invoice heading"],
  ["en", "status: \"Status\"", "English status heading"],
  ["fr", "status: \"Statut\"", "French status heading"],
  ["nl", "status: \"Status\"", "Dutch status heading"],
];

for (const [, needle, label] of requiredCopy) {
  if (!copy.includes(needle)) throw new Error(`Missing ${label}: ${needle}`);
}

const forbiddenDashboardLiterals = [
  '>Invoice</th>',
  '>Status</th>',
  '"Unable to delete conversion history."',
  '"Unable to sign out."',
  '`€${tier.price.toFixed(2)}/month`',
  '{user.role}</dd>',
];

for (const needle of forbiddenDashboardLiterals) {
  if (dashboard.includes(needle)) throw new Error(`Dashboard still contains hard-coded English UI: ${needle}`);
}

for (const needle of [
  '{tx("invoice")}',
  '{tx("status")}',
  'setActionError(tx("delete_error"))',
  'setActionError(tx("signout_error"))',
  '{tx("month")}',
  'user.role === "admin" ? tx("admin") : tx("member")',
  'tier.localized[lang].name',
  'tier.localized[lang].features',
]) {
  if (!dashboard.includes(needle)) throw new Error(`Dashboard is missing localized usage of ${needle}`);
}

console.log("dashboard-i18n-regression: PASS");
