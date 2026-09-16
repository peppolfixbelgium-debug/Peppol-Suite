import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/shell.tsx", "utf8");

assert.match(source, /!user \? <Link to=\"\/login\"[^>]*className=\"inline-flex max-\[380px\]:hidden xl:hidden/);
assert.match(source, /\{!user \? <Link to=\"\/login\" onClick=\{\(\) => setOpen\(false\)\} className=\"rounded-md bg-accent-soft/);
assert.match(source, /aria-label=\"Menu\" aria-expanded=\{open\}/);
assert.ok(source.includes('t(lang,"nav_login")'), "Mobile auth CTA must use the localized sign-in label.");

console.log("MOBILE AUTH NAV PASS");
