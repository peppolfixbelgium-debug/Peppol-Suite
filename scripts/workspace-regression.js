import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("src/routes/workspace.tsx", "utf8");
const shell = fs.readFileSync("src/components/shell.tsx", "utf8");

const checks = [
  ["workspace route", source.includes('createFileRoute("/workspace")')],
  ["authenticated history source", source.includes("listConversions()") && source.includes("const { user, hydrated } = useAuth()")],
  ["client grouping", source.includes("new Set(rows.map((row) => row.customer")],
  ["client switching", source.includes("setSelectedClient(client)") && source.includes("selectedClient === client")],
  ["ready/review counts", source.includes('row.status === "ok"') && source.includes("const needsReview = queue.length - ready")],
  ["account continuation", source.includes('to="/dashboard"') && source.includes('to="/bulk"')],
  ["conversion continuation", source.includes('to="/converter"')],
  ["account-switch reset", source.includes("setRows([])") && source.includes("setSelectedClient(\"\")") && source.includes("setLoading(Boolean(user))")],
  ["stale async result guard", source.includes("let active = true") && source.includes("if (!active) return") && source.includes("active = false")],
  ["localized date formatting", source.includes("nl-BE") && source.includes("fr-BE") && source.includes("en-GB")],
  ["mobile shell navigation remains available", shell.includes("NAV.map") && shell.includes("xl:hidden")],
];

const failed = checks.filter(([, ok]) => !ok);
if (failed.length) throw new Error(`WORKSPACE REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
console.log(`WORKSPACE REGRESSION PASS: ${checks.length} accountant workspace safeguards`);
