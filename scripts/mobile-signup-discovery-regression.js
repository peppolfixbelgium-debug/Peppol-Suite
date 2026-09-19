import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/routes/login.tsx", "utf8");

assert.match(
  source,
  /<h1[^>]*>\{t\(lang, "login_title"\)\}<\/h1><p[^>]*>\{t\(lang, "login_sub"\)\}<\/p>\s*<button[^>]*onClick=\{toggleMode\}/,
  "The auth mode switch must remain immediately after the login heading/subheading so signup is discoverable without scrolling."
);
assert.match(
  source,
  /aria-label=\{mode === "up" \? authCopy\[lang\]\.modePrompt : t\(lang, "signup_with_email"\)\}/,
  "The auth mode switch must expose an accessible localized label."
);
assert.match(
  source,
  /const toggleMode = \(\) => \{ setError\(null\); setMode\(mode === "up" \? "in" : "up"\); \};/,
  "The auth mode switch must toggle deterministically between sign-in and sign-up."
);
assert.match(
  source,
  /mode === "up" \? t\(lang, "signup_with_email"\) : t\(lang, "login_with_email"\)/,
  "The primary form action must reflect the selected auth mode."
);
assert.ok(source.includes('en: { google:'), "English auth copy must remain defined.");
assert.ok(source.includes('fr: { google:'), "French auth copy must remain defined.");
assert.ok(source.includes('nl: { google:'), "Dutch auth copy must remain defined.");

console.log("MOBILE SIGNUP DISCOVERY PASS");
