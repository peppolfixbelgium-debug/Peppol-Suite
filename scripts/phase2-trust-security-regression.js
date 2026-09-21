import { strict as assert } from "node:assert";
import fs from "node:fs";

const auth = fs.readFileSync("api/_lib/auth.ts", "utf8");
const conversions = fs.readFileSync("api/conversions.ts", "utf8");
const privacy = fs.readFileSync("src/lib/peppol/privacy-copy.ts", "utf8");
const legal = fs.readFileSync("docs/LEGAL-LAUNCH-CHECKLIST.md", "utf8");

const checks: Array<[string, boolean]> = [
  ["HttpOnly session cookie", /HttpOnly/.test(auth) && /SameSite=Lax/.test(auth)],
  ["production Secure session cookie", /NODE_ENV === "production" ? "; Secure" : ""/.test(auth)],
  ["session token hashing", /sha256(token)/.test(auth) && /token_hash/.test(auth)],
  ["password hashing cost", /PASSWORD_ITERATIONS = 600_000/.test(auth) && /PBKDF2/.test(auth)],
  ["same-origin write protection", /requireSameOrigin(request)/.test(conversions)],
  ["account-scoped conversion reads", /WHERE user_id = ${user\.id}/.test(conversions)],
  ["account-scoped history deletion", /DELETE FROM conversions WHERE user_id = ${user\.id}/.test(conversions)],
  ["security audit event on deletion", /conversion_history_deleted/.test(conversions)],
  ["live payment disclosure", /Live payment processing is disabled/.test(legal) && /paymentsBody/.test(privacy)],
  ["professional GDPR gate", /professional review/.test(legal) || /Professional/.test(legal)],
];

const failed = checks.filter(([, ok]) => !ok);
assert.equal(failed.length, 0, `TRUST SECURITY REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
console.log(`TRUST SECURITY REGRESSION PASS: ${checks.length} launch-boundary safeguards`);
