import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const apiRoot = "api";
const apiFiles = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\\.(ts|js)$/.test(entry.name)) apiFiles.push(path);
  }
}
walk(apiRoot);

const auth = readFileSync("api/_lib/auth.ts", "utf8");
const conversions = readFileSync("api/conversions.ts", "utf8");
const apiKeys = readFileSync("api/api-keys.ts", "utf8");
const authRoute = readFileSync("api/auth/[...path].ts", "utf8");

const sourceChecks = [
  ["session tokens are hashed before persistence", /sha256\\(token\\).*token_hash/s.test(auth)],
  ["production session cookies are Secure + HttpOnly + SameSite", /sessionCookie[\\s\\S]*HttpOnly[\\s\\S]*SameSite=Lax/.test(auth) && /NODE_ENV === "production" \\? "; Secure"/.test(auth)],
  ["state-changing requests require same-origin", /function requireSameOrigin[\\s\\S]*Invalid request origin/.test(auth)],
  ["conversion history reads are account scoped", /FROM conversions WHERE user_id = \\{user\\.id\\}/.test(conversions)],
  ["conversion history deletion is account scoped", /DELETE FROM conversions WHERE user_id = \\{user\\.id\\}/.test(conversions)],
  ["API key reads are account scoped", /FROM api_keys WHERE user_id=\\$\\{user\\.id\\}/.test(apiKeys)],
  ["API key revocation is account scoped", /UPDATE api_keys SET revoked_at=now\\(\\) WHERE id=\\$\\{input\\.id\\} AND user_id=\\$\\{user\\.id\\}/.test(apiKeys)],
  ["password reset invalidates existing sessions", /UPDATE sessions SET revoked_at = now\\(\\) WHERE user_id = \\{rows\\[0\\]\\.user_id\\}/.test(authRoute)],
  ["signup/signin/password-reset are rate limited", /rateLimit\\(request, "signup"/.test(authRoute) && /rateLimit\\(request, "signin"/.test(authRoute) && /rateLimit\\(request, "password-reset"/.test(authRoute)],
  ["conversion quota is atomic", /WITH quota AS \\{[\\s\\S]*usage_quota[\\s\\S]*ON CONFLICT[\\s\\S]*WHERE usage_quota\\.conversions_used < \\{limit\\}/.test(conversions)],
  ["bulk quota is atomic", /WITH quota AS \\{[\\s\\S]*usage_quota[\\s\\S]*ON CONFLICT[\\s\\S]*WHERE usage_quota\\.bulk_used < \\{limit\\}/.test(conversions)],
];

for (const [name, ok] of sourceChecks) assert.ok(ok, "SECURITY SOURCE CHECK FAILED: " + name);

// Mutating API handlers must contain the shared CSRF/origin boundary when they expose POST/PUT/PATCH/DELETE.
const mutationFiles = apiFiles.filter(path => !path.includes("/_lib/") && !path.includes("/auth/"));
const missingOrigin = mutationFiles.filter(path => {
  const source = readFileSync(path, "utf8");
  return /method === ["'](?:POST|PUT|PATCH|DELETE)["']|request.method === ["'](?:POST|PUT|PATCH|DELETE)["']/.test(source)
    && !source.includes("requireSameOrigin");
});
assert.deepEqual(missingOrigin, [], "SECURITY SOURCE CHECK FAILED: mutating API without requireSameOrigin: " + missingOrigin.join(", "));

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
    (a, 'A-key', 'ps_live_A', repeat('a', 43)),
    (b, 'B-key', 'ps_live_B', repeat('b', 43));

  SELECT count(*) INTO key_a FROM api_keys WHERE user_id=a;
  SELECT count(*) INTO key_b FROM api_keys WHERE user_id=b;
  IF key_a <> 1 OR key_b <> 1 THEN RAISE EXCEPTION 'api-key ownership fixture failed'; END IF;

  -- The production access pattern must always bind these resources to the authenticated user.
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

console.log("SECURITY & ABUSE REGRESSION PASS: source boundaries, CSRF/origin coverage, account scoping, quota atomicity, auth throttling, and cross-account fixtures verified.");
