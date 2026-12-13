import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("src/routes/workspace.tsx", "utf8");
const shell = fs.readFileSync("src/components/shell.tsx", "utf8");
const mode = fs.readFileSync("src/lib/peppol/app-mode.ts", "utf8");
const clients = fs.readFileSync("src/lib/peppol/client-workspace.ts", "utf8");

const checks = [
  ["workspace route", source.includes('createFileRoute("/workspace")')],
  ["authenticated access gate", source.includes("if (!user) return")],
  ["browser-only storage warning", source.includes("stored only in this browser/device")],
  ["no permanent client database claim", source.includes("not use this workspace as a permanent client database")],
  ["client creation", source.includes("function addClient") && source.includes("crypto.randomUUID()")],
  ["central local client storage", clients.includes("localStorage") && clients.includes("WorkspaceClient")],
  ["mode model", mode.includes('type AppMode = "simple" | "accountant"')],
  ["switchable modes", shell.includes("ModeSwitch") && shell.includes("chooseMode")],
  ["first-use chooser", shell.includes("ModeChooser") && shell.includes("How would you like to use Peppol Suite?")],
  ["mobile mode switch", shell.includes("<ModeSwitch lang={lang} mode={mode}")],
];

const failed = checks.filter(([, ok]) => !ok);
assert.equal(failed.length, 0, `WORKSPACE REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
console.log(`WORKSPACE REGRESSION PASS: ${checks.length} consolidated workspace safeguards`);
