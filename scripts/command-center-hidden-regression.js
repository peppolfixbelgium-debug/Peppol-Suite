import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Command Center is hidden behind SHOW_COMMAND_CENTER
// (src/lib/feature-flags.ts). If it is intentionally re-enabled by
// flipping that flag to true, update this regression in the same PR.
const flags = readFileSync("src/lib/feature-flags.ts", "utf8");
const shell = readFileSync("src/components/shell.tsx", "utf8");
const route = readFileSync("src/routes/command-center.tsx", "utf8");

assert.match(
  flags,
  /export const SHOW_COMMAND_CENTER: boolean = false;/,
  "SHOW_COMMAND_CENTER must stay false while the Command Center is hidden.",
);

// Both nav links (desktop More menu + mobile menu) are flag-gated,
// and no ungated /command-center link remains in the shell.
const gatedLinks = shell.match(/SHOW_COMMAND_CENTER && user\?\.role === "admin" \? <Link to="\/command-center"/g) ?? [];
assert.equal(gatedLinks.length, 2, "Desktop and mobile Command Center links must both be gated by SHOW_COMMAND_CENTER.");
assert.equal(
  (shell.match(/<Link to="\/command-center"/g) ?? []).length,
  2,
  "Shell must not contain any other /command-center link.",
);

// Route guard: hidden page, no board, and no GitHub fetch while off.
assert.ok(route.includes('import { SHOW_COMMAND_CENTER } from "@/lib/feature-flags";'));
assert.match(route, /if \(!SHOW_COMMAND_CENTER\) return .*Page not available/);
assert.match(route, /if \(!SHOW_COMMAND_CENTER \|\| !hydrated \|\| user\?\.role !== "admin"\) return;/);

// The board code itself is kept, not deleted, so flipping the flag
// restores it exactly.
assert.ok(route.includes("CEO Command Center"), "Command Center board code must be retained for re-enabling.");
assert.ok(shell.includes("commandCenter"), "Command Center nav copy must be retained for re-enabling.");

console.log("COMMAND CENTER HIDDEN (FLAG OFF, CODE RETAINED) PASS");
