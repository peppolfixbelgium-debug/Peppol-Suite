import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const dashboard = readFileSync("src/routes/dashboard.tsx", "utf8");
const checklist = readFileSync("src/components/activation-checklist.tsx", "utf8");

assert.ok(dashboard.includes("<ActivationChecklist />"), "onboarding regression: dashboard activation checklist integration missing");
assert.ok(checklist.includes("const STEPS"), "onboarding regression: activation step definition missing");
assert.ok(checklist.includes('to: "/converter"'), "onboarding regression: converter handoff missing");
assert.ok(checklist.includes('to: "/readiness"'), "onboarding regression: readiness handoff missing");
assert.ok(checklist.includes('to: "/bulk"'), "onboarding regression: bulk handoff missing");
assert.ok(checklist.includes("window.localStorage.getItem(STORAGE_KEY)"), "onboarding regression: browser-local persistence read missing");
assert.ok(checklist.includes("window.localStorage.setItem(STORAGE_KEY"), "onboarding regression: browser-local persistence write missing");
assert.ok(checklist.includes("try {"), "onboarding regression: malformed local state must be safely ignored");
assert.ok(checklist.includes("aria-pressed={isDone}"), "onboarding regression: activation toggle accessibility missing");
assert.ok(checklist.includes("Progress is stored only in this browser"), "onboarding regression: local-only data handling disclosure missing");
assert.ok(checklist.includes("PHASE 2 · ACTIVATION"), "onboarding regression: activation surface label missing");
assert.ok(checklist.includes("Get to your first useful result"), "onboarding regression: activation heading missing");
assert.ok(checklist.includes("done === STEPS.length"), "onboarding regression: completion state missing");

console.log("ONBOARDING ACTIVATION PASS: dashboard checklist and handoffs are guarded");
