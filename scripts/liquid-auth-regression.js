import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const login = readFileSync("src/routes/login.tsx", "utf8");
const story = readFileSync("src/components/auth-story.tsx", "utf8");
const styles = readFileSync("src/styles.css", "utf8");
const logoDark = readFileSync("public/logo-dark.svg", "utf8");
// Approved B1 palette + wave travel
for (const hex of ["#0A1633", "#2A4A8F", "#D9B98A", "#F5EFE2", "#12224A"]) assert.ok(styles.includes(hex), `B1 hex missing ${hex}`);
assert.ok(login.includes('className="page-frame auth-page liquid-auth" data-mode={mode}'));
assert.ok(login.includes("liquid-auth-band"));
assert.ok(styles.includes('.liquid-auth[data-mode="up"] .liquid-auth-band'));
assert.ok(styles.includes("1150ms"));
// Real logo, exact live colours, tight wordmark gap
assert.ok(story.includes('src="/logo-dark.svg?v=3"'));
for (const hex of ["#60A5FA", "#3B82F6", "#34D399", "#F4F1EB"]) assert.ok(logoDark.includes(hex), `logo hex missing ${hex}`);
assert.ok(logoDark.includes('dx="7"'), "wordmark gap must stay tight");
assert.ok(!logoDark.includes('x="194"'));
// Real auth wiring preserved; OTP UI only with real OTP backend (2026-12-25)
for (const token of ["await signUp(name, email, password)", "await signIn(email, password)", "/api/auth/oauth/google/start", "/api/auth/oauth/microsoft/start", 'Link to="/reset-password"']) assert.ok(login.includes(token), token);
const authHandler = readFileSync("api/auth/[...path].ts", "utf8");
assert.ok(login.includes("auth-otp-boxes") && authHandler.includes("otp-verify") && authHandler.includes("email_not_configured"), "OTP UI requires real fail-closed OTP backend");
assert.ok(styles.includes("prefers-reduced-motion"));
// Mobile defect repair: stacked layout, crest horizontal, no dotted void
for (const token of ["grid-template-columns:minmax(0,1fr)!important","height:210px","min-height:calc(100dvh - 7.5rem)"]) assert.ok(styles.includes(token), token);
assert.ok(story.includes('/logo-dark.svg?v=3'), "logo cache-bust");
console.log("liquid-auth regression: PASS");
