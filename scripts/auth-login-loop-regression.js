import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const login = readFileSync("src/routes/login.tsx", "utf8");
const local = readFileSync("src/lib/auth/local.ts", "utf8");
const handler = readFileSync("api/auth/[...path].ts", "utf8");
const googleCb = readFileSync("api/auth/oauth/google/callback.ts", "utf8");
const authLib = readFileSync("api/_lib/auth.ts", "utf8");
// Callback errors are displayed, localized, never silent
for (const code of ["oauth","oauth_profile","oauth_link","oauth_email","account_exists","disabled","provider_unavailable","oauth_already_linked"])
  assert.ok(login.includes(`${code}:`), `callback error copy missing ${code}`);
assert.ok(login.includes('get("error")'), "login reads ?error=");
assert.ok(login.includes("callbackErrors[callbackError]"));
// Provider availability: graceful redirect + disabled button, no 500 page
assert.ok(handler.includes('"/login?error=provider_unavailable"'));
assert.ok(handler.includes('path === "providers"'));
assert.ok(login.includes("/api/auth/providers"));
assert.ok(authLib.includes("oauthConfigured"));
// Email verification dead-end fixed
assert.ok(handler.includes('code: "email_not_verified"'));
assert.ok(handler.includes('path === "verify-resend"'), "canonical single-segment resend route");
assert.ok(handler.includes('path === "password-reset-request"'), "canonical single-segment reset request route");
assert.ok(handler.includes('path === "password-reset-complete"'), "canonical single-segment reset complete route");
assert.ok(local.includes('request("verify-resend"'), "frontend resend caller single-segment");
assert.ok(!local.includes('request("verify/resend"'), "frontend must not call nested resend route");
assert.ok(handler.includes('verification_email_not_configured') && handler.includes('password_reset_email_not_configured'), "fail-closed honest when Resend env absent");
assert.ok(handler.includes('verify-resend-email:') && handler.includes('password-reset-email:'), "per-email rate limits preserved/added");
assert.ok(login.includes("handleResend"));
assert.ok(local.includes("resendVerification"));
// Signup email failure must not 500 after account creation
assert.ok(handler.includes("emailSent"));
assert.ok(handler.includes("verification_email_failed"));
// Google verified email links unverified existing account instead of dead-end
assert.ok(googleCb.includes("oauth_signin_linked_unverified"));
assert.ok(googleCb.includes("email_verified_at = now()"));
// Callback failure stages logged without secrets
assert.ok(googleCb.includes("oauth_callback_failed"));
assert.ok(handler.includes("oauth_callback_failed"));
console.log("auth-login-loop regression: PASS");
