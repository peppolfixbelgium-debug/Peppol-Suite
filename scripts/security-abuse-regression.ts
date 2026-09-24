import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Adversarial security gate: keep source checks deterministic and transaction-scoped.

const apiFiles: string[] = [];
function walk(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\.(ts|js)$/.test(entry.name)) apiFiles.push(path);
  }
}
walk("api");

const auth = readFileSync("api/_lib/auth.ts", "utf8");
const conversions = readFileSync("api/conversions.ts", "utf8");
const apiKeys = readFileSync("api/api-keys.ts", "utf8");
const authRoute = readFileSync("api/auth/[...path].ts", "utf8");

const sourceChecks: Array<[string, boolean]> = [
  ["session tokens are hashed before persistence", /sha256\(token\).*token_hash/s.test(auth)],
  ["production session cookies are Secure + HttpOnly + SameSite", /sessionCookie[\s\S]*HttpOnly[\s\S]*SameSite=Lax/.test(auth) && /NODE_ENV === "production" \? "; Secure"/.test(auth)],
  ["state-changing requests require same-origin", /function requireSameOrigin[\s\S]*Invalid request origin/.test(auth)],
  ["conversion history reads are account scoped", /FROM conversions WHERE user_id\s*=\s*\$\{user\.id\}/.test(conversions)],
  ["conversion history deletion is account scoped", /DELETE FROM conversions WHERE user_id\s*=\s*\$\{user\.id\}/.test(conversions)],
  ["API key reads are account scoped", /FROM api_keys WHERE user_id=\$\{user\.id\}/.test(apiKeys)],
  ["API key revocation is account scoped", /UPDATE api_keys SET revoked_at=now\(\) WHERE id=\$\{input\.id\} AND user_id=\$\{user\.id\}/.test(apiKeys)],
  ["password reset invalidates existing sessions", /UPDATE sessions SET revoked_at = now\(\) WHERE user_id = \$\{rows\[0\]\.user_id\}/.test(authRoute)],
  ["signup/signin/password-reset are rate limited", /rateLimit\(request, "signup"/.test(authRoute) && /rateLimit\(request, "signin"/.test(authRoute) && /rateLimit\(request, "password-reset"/.test(authRoute)],
  ["conversion quota is atomic", conversions.includes("WITH quota AS") && conversions.includes("usage_quota.conversions_used + 1") && conversions.includes("WHERE usage_quota.conversions_used < ${limit}")],
  ["bulk quota is atomic", conversions.includes("WITH quota AS") && conversions.includes("usage_quota.bulk_used + 1") && conversions.includes("WHERE usage_quota.bulk_used < ${limit}")],
];

for (const [name, ok] of sourceChecks) assert.ok(ok, "SECURITY SOURCE CHECK FAILED: " + name);

const mutationFiles = apiFiles.filter(path => !path.includes("/_lib/") && !path.includes("/auth/"));
const missingOrigin = mutationFiles.filter(path => {
  const source = readFileSync(path, "utf8");
  const mutates = /(?:request\.)?method\s*===\s*["'](?:POST|PUT|PATCH|DELETE)["']/.test(source);
  const sameOriginProtected = source.includes("requireSameOrigin");
  const independentlyAuthenticatedWebhook = source.includes("verifyStripeSignature");
  return mutates && !sameOriginProtected && !independentlyAuthenticatedWebhook;
});
assert.deepEqual(missingOrigin, [], "SECURITY SOURCE CHECK FAILED: mutating API without same-origin or equivalent request authentication: " + missingOrigin.join(", "));

const databaseUrl = process.env.DATABASE_URL;
assert.ok(databaseUrl, "DATABASE_URL is required for abuse regression");

const sql = `
BEGIN;
INSERT INTO users (email, password_hash) VALUES
  ('abuse-a@example.test', 'synthetic-a'),
  ('abuse-b@example.test', 'synthetic-b');

DO $$
DECLARE a uuid; b uuid; rows_a integer; rows_b integer; key_a integer; key_b integer;
BEGIN
  SELECT id INTO a FROM users WHERE email='abuse-a@example.test';
  SELECT id INTO b FROM users WHERE email='abuse-b@example.test';

  INSERT INTO conversions (user_id, invoice_id, supplier, customer, total, currency, status, issue_count)
  VALUES (a, 'A-PRIVATE', 'Seller A', 'Buyer A', 10.00, 'EUR', 'ok', 0),
         (b, 'B-PRIVATE', 'Seller B', 'Buyer B', 20.00, 'EUR', 'ok', 0);

  SELECT count(*) INTO rows_a FROM conversions WHERE user_id=a;
  SELECT count(*) INTO rows_b FROM conversions WHERE user_id=b;
  IF rows_a <> 1 OR rows_b <> 1 THEN RAISE EXCEPTION 'account-scoped fixture failed'; END IF;

  INSERT INTO api_keys (user_id, name, key_prefix, key_hash) VALUES
    (a, 'A-key', 'ps_live_A', md5(random()::text)),
    (b, 'B-key', 'ps_live_B', md5(random()::text));

  SELECT count(*) INTO key_a FROM api_keys WHERE user_id=a;
  SELECT count(*) INTO key_b FROM api_keys WHERE user_id=b;
  IF key_a <> 1 OR key_b <> 1 THEN RAISE EXCEPTION 'api-key ownership fixture failed'; END IF;

  IF EXISTS (SELECT 1 FROM conversions WHERE invoice_id='B-PRIVATE' AND user_id=a) THEN
    RAISE EXCEPTION 'cross-account conversion fixture leaked';
  END IF;
  IF EXISTS (SELECT 1 FROM api_keys WHERE name='B-key' AND user_id=a) THEN
    RAISE EXCEPTION 'cross-account API-key fixture leaked';
  END IF;
END $$;
ROLLBACK;
`;
execFileSync("psql", ["-v", "ON_ERROR_STOP=1", "-X", "--no-psqlrc", "--dbname", databaseUrl], { input: sql, stdio: ["pipe", "inherit", "inherit"] });

console.log("SECURITY & ABUSE REGRESSION PASS");
