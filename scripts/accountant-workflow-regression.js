import { strict as assert } from "node:assert";
import fs from "node:fs";
const bulk = fs.readFileSync("src/routes/bulk.tsx", "utf8");
const converter = fs.readFileSync("src/routes/converter.tsx", "utf8");
const picker = fs.readFileSync("src/components/client-picker.tsx", "utf8");
const shell = fs.readFileSync("src/components/shell.tsx", "utf8");

assert.match(bulk, /ClientPicker/);
assert.match(bulk, /selectedClient/);
assert.match(converter, /Possible client found/);
assert.match(converter, /Confirm client/);
assert.match(converter, /Choose another \/ continue without client/);
assert.match(picker, /getWorkspaceClients/);
assert.match(picker, /suggestedClient/);
assert.match(shell, /Simple/);
assert.match(shell, /Accountant/);
assert.doesNotMatch(bulk, /AccountantWorkflowPanel/);
console.log("ACCOUNTANT WORKFLOW REGRESSION PASS: unified client selection, explicit confirmation, and switchable modes");
