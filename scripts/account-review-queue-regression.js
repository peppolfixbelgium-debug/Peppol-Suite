import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("src/routes/dashboard.tsx", "utf8");
assert.match(source, /function FirmReviewQueue/);
assert.match(source, /const \\[client, setClient\\] = useState\\("all"\\)/);
assert.match(source, /const clients = useMemo/);
assert.match(source, /rows\\.map\\(\\(row\\) => row\\.customer\\.trim\\(\\)/);
assert.match(source, /client === "all" \\? rows : rows\\.filter/);
assert.match(source, /row\\.customer\\.trim\\(\\) === client/);
assert.match(source, /const review = filtered\\.filter\\(\\(row\\) => row\\.status !== "ok"\\)/);
assert.match(source, /const ready = filtered\\.filter\\(\\(row\\) => row\\.status === "ok"\\)/);
assert.match(source, /tx\\("review_queue"\\)/);
assert.match(source, /tx\\("ready_queue"\\)/);
assert.match(source, /tx\\("needs_review"\\)/);
assert.match(source, /tx\\("ready"\\)/);
assert.match(source, /id="firm-client-filter"/);
assert.match(source, /historyFilter/);
assert.match(source, /setHistoryFilter/);
assert.match(source, /reviewRows/);
assert.match(source, /visibleRows/);
assert.match(source, /row\\.status === "issues"/);
assert.match(source, /row\\.status !== "issues"/);
assert.match(source, /onClick=\\{handleDeleteHistory\\}/);
assert.match(source, /tx\\("firm_queue"\\)/);
assert.match(source, /FirmReviewQueue rows=\\{rows\\}/);
assert.doesNotMatch(source, /to="\\/review-queue"/);

const workspace = fs.readFileSync("src/components/firm-workspace.tsx", "utf8");
assert.match(workspace, /en: \\{/);
assert.match(workspace, /fr: \\{/);
assert.match(workspace, /nl: \\{/);
assert.match(workspace, /const lang = usePrefs/);
assert.match(workspace, /const tx = copy\\[lang\\]/);
assert.match(workspace, /tx\\.title/);
assert.match(workspace, /tx\\.note/);
assert.match(workspace, /const KEY = "peppol-phase2-workspace"/);
assert.match(workspace, /const storageKey = user \\? `\\$\\{KEY\\}:\\$\\{user\\.id\\}` : null/);
assert.match(workspace, /storageKey \\? localStorage\\.getItem\\(storageKey\\) : null/);
assert.match(workspace, /if \\(!raw\\) return;/);
assert.match(workspace, /if \\(storageKey\\) localStorage\\.setItem\\(storageKey/);

assert.doesNotMatch(source, /\\bactiveCustomer\\b/);
assert.doesNotMatch(source, /\\bsetActiveCustomer\\b/);
assert.doesNotMatch(source, /\\bcn\\s*\\(/);

console.log("ACCOUNT REVIEW QUEUE PASS: repeat-use triage controls and user-scoped workspace persistence are present");
