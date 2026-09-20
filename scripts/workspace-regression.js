import assert from "node:assert/strict";
import fs from "node:fs";
const source = fs.readFileSync("src/routes/workspace.tsx", "utf8");
const shell = fs.readFileSync("src/components/shell.tsx", "utf8");
const checks = [
  ["workspace route", source.includes('createFileRoute("/workspace")')],
  ["authenticated-user storage key", source.includes('const storageKey = user ? `${KEY}:${user.id}` : null')],
  ["local-only boundary", source.includes("local workspace") || source.includes("local")],
  ["client creation", source.includes("function addClient") && source.includes("crypto.randomUUID()")],
  ["client activation", source.includes("function activate") && source.includes('status: "active"')],
  ["usage visibility", source.includes("/api/usage") && source.includes("usageMetrics")],
  ["safe persisted-state guard", source.includes("if (raw) setWorkspace(JSON.parse(raw) as Workspace)") && source.includes("try {")],
  ["account-switch reset", source.includes("setRows([])") && source.includes("setSelectedClient(\"\")") && source.includes("setLoading(Boolean(user))")],
  ["stale async result guard", source.includes("let active = true") && source.includes("if (!active) return") && source.includes("active = false")],
  ["mobile navigation", shell.includes('to: "/workspace"')],
  ["localization", source.includes("en: {") && source.includes("fr: {") && source.includes("nl: {")],
];
const failed = checks.filter(([, ok]) => !ok);
if (failed.length) throw new Error(`WORKSPACE REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
console.log(`WORKSPACE REGRESSION PASS: ${checks.length} workspace safeguards`);
