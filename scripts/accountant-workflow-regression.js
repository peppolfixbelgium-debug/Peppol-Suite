import assert from "node:assert/strict";
import fs from "node:fs";

const route = fs.readFileSync("src/routes/accountant-workspace.tsx", "utf8");
const command = fs.readFileSync("src/routes/command-center.tsx", "utf8");

assert.match(route, /createFileRoute\("\/accountant-workspace"\)/);
assert.match(route, /Client Horizon BV/);
assert.match(route, /Atelier Nord/);
assert.match(route, /aria-pressed/);
assert.match(route, /\/converter/);
assert.match(route, /\/bulk/);
assert.match(route, /persistence|persist/i);
assert.match(route, /Preview foundation only|Base Preview|Alleen Preview/);
assert.match(command, /Accountant workflow/);

console.log("ACCOUNTANT WORKFLOW FOUNDATION PASS");
