import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/shell.tsx", "utf8");

assert.match(source, /!user \? <Link to=\"\/login\"[^>]*className=\"inline-flex max-\[380px\]:hidden xl:hidden/);
assert.match(source, /\{!user \? <Link to=\"\/login\" onClick=\{\(\)\s*=>\s*setOpen\(false\)\} className=\"rounded-md bg-accent-soft/);
assert.match(source, /aria-label=\"Menu\" aria-expanded=\{open\}/);
assert.ok(source.includes('t(lang,"nav_login")'), "Mobile auth CTA must use the localized sign-in label.");
assert.ok(source.includes('t(lang, "nav_logout")'), "Authenticated navigation must use the localized sign-out label.");
assert.ok(source.includes("handleMobileSignOut"), "Mobile sign-out must close the menu after signing out.");
assert.ok(source.includes('className="hidden xl:block"><AuthSlot/></div>'), "Desktop authenticated navigation must expose the account/sign-out slot from xl upward.");
assert.ok(source.includes('<LogOut className="size-4" aria-hidden="true" />'), "Sign-out must have a clear logout icon.");
assert.ok(source.includes("border-l border-border pl-3"), "Desktop sign-out must be visually separated from account actions.");

console.log("MOBILE AUTH NAV PASS");
