import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("src/routes/dashboard.tsx", "utf8");
assert.match(source, /Review queue/);
assert.match(source, /historyFilter/);
assert.match(source, /clientFilter/);
assert.match(source, /setClientFilter/);
assert.match(source, /clients = useMemo/);
assert.match(source, /row\.customer === clientFilter/);
assert.match(source, /Needs review/);
assert.match(source, /READY/);
assert.match(source, /filteredRows\.map/);
assert.match(source, /row\.status === "issues"/);
assert.match(source, /row\.status === "ok"/);
assert.match(source, /CLIENTS_KEY/);
assert.match(source, /storageKey/);
assert.match(source, /user\\?\\.id/);
assert.match(source, /localStorage\\.setItem\\(storageKey/);
assert.match(source, /id="phase2-review-queue"/);
assert.match(source, /href="#phase2-review-queue"/);
assert.doesNotMatch(source, /to="\/review-queue"/);

const workspace = fs.readFileSync("src/components/firm-workspace.tsx", "utf8");
assert.match(workspace, /en: \{/);
assert.match(workspace, /fr: \{/);
assert.match(workspace, /nl: \{/);
assert.match(workspace, /const lang = usePrefs/);
assert.match(workspace, /const tx = copy\[lang\]/);
assert.match(workspace, /tx\.title/);
assert.match(workspace, /tx\.note/);

// The Phase 2 workspace is intentionally browser-local, but persisted state must still
// be isolated per authenticated user so one account cannot hydrate another account's clients.
assert.match(workspace, /const KEY = "peppol-phase2-workspace"/);
assert.match(workspace, /const storageKey = user \? `\$\{KEY\}:\$\{user\.id\}` : null/);
assert.match(workspace, /storageKey \? localStorage\.getItem\(storageKey\) : null/);
assert.match(workspace, /if \(!raw\) return;/);
assert.match(workspace, /if \(storageKey\) localStorage\.setItem\(storageKey/);

// Keep the regression fixture aligned with the P0 typecheck recovery: these stale
// references/helpers previously broke the dashboard compile on the Phase 2 branch.
assert.doesNotMatch(source, /\bactiveCustomer\b/);
assert.doesNotMatch(source, /\bsetActiveCustomer\b/);
assert.doesNotMatch(source, /\bcn\s*\(/);

console.log("ACCOUNT REVIEW QUEUE PASS: repeat-use triage controls and user-scoped workspace persistence are present");
