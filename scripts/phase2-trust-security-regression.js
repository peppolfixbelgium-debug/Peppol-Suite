import { strict as assert } from "node:assert";
import fs from "node:fs";

const auth = fs.readFileSync("api/_lib/auth.ts", "utf8");
const conversions = fs.readFileSync("api/conversions.ts", "utf8");
const privacy = fs.readFileSync("src/lib/peppol/privacy-copy.ts", "utf8");
const legal = fs.readFileSync("docs/LEGAL-LAUNCH-CHECKLIST.md", "utf8");

const checks = [
  ["HttpOnly session cookie", auth.includes("HttpOnly") && auth.includes("SameSite=Lax")],
  ["production Secure session cookie", auth.includes('process.env.NODE_ENV === "production" ? "; Secure" : ""')],
  ["session token hashing", auth.includes("sha256(token)") && auth.includes("token_hash")],
  ["password hashing cost", auth.includes("PASSWORD_ITERATIONS = 600_000") && auth.includes('name: "PBKDF2"')],
  ["same-origin write protection", conversions.includes("requireSameOrigin(request)")],
  ["account-scoped conversion reads", conversions.includes("WHERE user_id = ${user.id} ORDER BY created_at")],
  ["account-scoped history deletion", conversions.includes("DELETE FROM conversions WHERE user_id = ${user.id} RETURNING id")],
  ["security audit event on deletion", conversions.includes("conversion_history_deleted")],
  ["live payment disclosure", legal.includes("Live payment processing is disabled") && privacy.includes("paymentsBody")],
  ["professional GDPR gate", legal.toLowerCase().includes("professional review") || legal.includes("Professional")],
];

const failed = checks.filter(([, ok]) => !ok);
assert.equal(failed.length, 0, `TRUST SECURITY REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
console.log(`TRUST SECURITY REGRESSION PASS: ${checks.length} launch-boundary safeguards`);
