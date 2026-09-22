import assert from "node:assert/strict";
import fs from "node:fs";

const workspace = fs.readFileSync("src/routes/workspace.tsx", "utf8");
const shell = fs.readFileSync("src/components/shell.tsx", "utf8");
const picker = fs.readFileSync("src/components/client-picker.tsx", "utf8");

const required = [
  ["consolidated workspace route", workspace.includes('createFileRoute("/workspace")')],
  ["client management", workspace.includes("function addClient") && workspace.includes("Clients")],
  ["browser-only storage", workspace.includes("stored only in this browser/device")],
  ["client suggestion flow", workspace.includes("may suggest a matching client")],
  ["client picker", picker.includes("Client (optional)")],
  ["mode switch", shell.includes("Simple") && shell.includes("Accountant")],
  ["workspace navigation", shell.includes('to: "/workspace"')],
  ["old fragmented routes hidden", !shell.includes('to: "/firm-workflow"') && !shell.includes('to: "/review-queue"')],
];

const failed = required.filter(([, ok]) => !ok);
assert.equal(failed.length, 0, `FIRM WORKFLOW REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
console.log(`FIRM WORKFLOW REGRESSION PASS: ${required.length} consolidated accountant safeguards`);
