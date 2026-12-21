import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/shell.tsx", "utf8");
const loginSource = readFileSync("src/routes/login.tsx", "utf8");

assert.match(source, /!user \? <Link to="\/login"[^>]*className="app-header-login inline-flex max-\[639px\]:hidden xl:hidden/);
assert.match(source, /\{!user \? <Link to="\/login" onClick=\{\(\)\s*=>\s*setOpen\(false\)\} className="rounded-md bg-accent-soft/);
assert.match(source, /aria-label=\{shellCopy\[lang\]\.menu\} aria-expanded=\{open\}/);
assert.ok(source.includes('t(lang,"nav_login")'), "Mobile auth CTA must use the localized sign-in label.");
assert.ok(source.includes('t(lang, "nav_logout")'), "Authenticated navigation must use the localized sign-out label.");
assert.ok(source.includes("handleMobileSignOut"), "Mobile sign-out must close the menu after signing out.");
assert.ok(source.includes('className="hidden xl:block"><AuthSlot/></div>'), "Desktop authenticated navigation must expose the account/sign-out slot from xl upward.");
assert.ok(source.includes('<LogOut className="size-4" aria-hidden="true" />'), "Sign-out must have a clear logout icon.");
assert.ok(source.includes("border-l border-border pl-3"), "Desktop sign-out must be visually separated from account actions.");

assert.match(loginSource, /<h1[^>]*>\{mode === "up" \? t\(lang, "signup_with_email"\) : t\(lang, "login_title"\)\}<\/h1>/, "Login heading must remain localized and follow the auth mode.");
assert.match(loginSource, /<p className="auth-subtitle">\{t\(lang, "login_sub"\)\}<\/p>/, "Login subheading must remain localized.");
assert.match(loginSource, /<button[^>]*className="auth-mode-toggle" onClick=\{toggleMode\} aria-label=/, "Auth mode switch must remain immediately discoverable and accessible.");
assert.ok(loginSource.includes('setMode(mode === "up" ? "in" : "up")'), "Auth mode switch must toggle deterministically.");
assert.ok(loginSource.includes('{mode === "up" ? t(lang, "signup_with_email") : t(lang, "login_with_email")}'), "Primary action must follow the selected auth mode.");
assert.ok(loginSource.includes("await signUp(name, email, password)"), "Sign-up mode must invoke the existing sign-up flow.");

console.log("MOBILE AUTH NAV + SIGNUP DISCOVERY PASS");
