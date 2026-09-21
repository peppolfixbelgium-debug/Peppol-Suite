import assert from "node:assert/strict";
import fs from "node:fs";

const route = fs.readFileSync("src/routes/accountant-workspace.tsx", "utf8");
const command = fs.readFileSync("src/routes/command-center.tsx", "utf8");
const routeTree = fs.readFileSync("src/routeTree.gen.ts", "utf8");

assert.match(route, /createFileRoute\("\/accountant-workspace"\)/);
assert.match(route, /Client Horizon BV/);
assert.match(route, /Atelier Nord/);
assert.match(route, /aria-pressed/);
assert.match(route, /aria-live="polite"/);
assert.match(route, /\/converter/);
assert.match(route, /\/bulk/);
assert.match(route, /Preview foundation only/);
assert.match(route, /Base Preview/);
assert.match(route, /Alleen Preview/);
assert.match(route, /const selectedStatusCount = 1/);
assert.match(route, /\{selectedStatusCount\}/);
assert.match(route, /client\.status === "ready" \? c\.ready : c\.review/);

// The top-level dashboard handoff is part of the localized workspace shell.
// Keep all three locale values and the rendered copy lookup under regression.
assert.match(route, /accountDashboard:"Account dashboard"/);
assert.match(route, /accountDashboard:"Tableau de bord du compte"/);
assert.match(route, /accountDashboard:"Accountdashboard"/);
assert.match(route, /\{c\.accountDashboard\}/);

// This Phase 2 slice is intentionally a preview-only foundation. Keep the
// regression guard explicit so future edits cannot silently introduce browser
// or backend persistence before the persistence design is approved.
assert.doesNotMatch(route, /localStorage|sessionStorage|indexedDB|createClient\(|supabase\.|fetch\(/);

// The route must be registered in the generated TanStack route tree so the
// type-safe /accountant-workspace links cannot regress to a compile failure.
assert.match(routeTree, /accountant-workspace/);
assert.match(command, /Accountant workflow/);

console.log("ACCOUNTANT WORKFLOW FOUNDATION PASS");
