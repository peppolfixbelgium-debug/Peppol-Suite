import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { generateOtpCode, hashOtpCode, isValidOtpFormat, verifyOtpCode, OTP_MAX_ATTEMPTS, OTP_RESEND_COOLDOWN_SECONDS, OTP_TTL_MINUTES } from "../api/_lib/otp.js";

assert.equal(OTP_TTL_MINUTES, 10);
assert.equal(OTP_MAX_ATTEMPTS, 5);
assert.equal(OTP_RESEND_COOLDOWN_SECONDS, 60);
for (let i = 0; i < 200; i++) assert.match(generateOtpCode(), /^\d{6}$/);
assert.equal(isValidOtpFormat("012345"), true);
assert.equal(isValidOtpFormat("12345"), false);
assert.equal(isValidOtpFormat("12345a"), false);
assert.equal(isValidOtpFormat(123456), false);

const hash = await hashOtpCode("user@example.test", "012345");
assert.ok(!hash.includes("012345"), "plaintext code must not be stored");
assert.equal(await verifyOtpCode("user@example.test", "012345", hash), true);
assert.equal(await verifyOtpCode("user@example.test", "012346", hash), false);
assert.equal(await verifyOtpCode("other@example.test", "012345", hash), false, "hash bound to email");
const hash2 = await hashOtpCode("user@example.test", "012345");
assert.notEqual(hash, hash2, "salted hashes differ");

const handler = readFileSync("api/auth/[...path].ts", "utf8");
assert.match(handler, /email_not_configured/, "fail closed without Resend");
assert.match(handler, /otp\/request/); assert.match(handler, /otp\/verify/);
assert.match(handler, /attempts \+ 1 >=/, "attempt cap invalidates");
assert.match(handler, /used_at IS NULL AND attempts </, "atomic single-use claim");
assert.match(handler, /otp-request-email:/, "per-email rate limit");
assert.match(handler, /otp_signin/); assert.match(handler, /email_verified_otp/);
const migration = readFileSync("migrations/005_email_otp.sql", "utf8");
assert.match(migration, /CREATE TABLE IF NOT EXISTS email_otps/);
assert.match(migration, /code_hash TEXT NOT NULL/);
const login = readFileSync("src/routes/login.tsx", "utf8");
assert.match(login, /auth-otp-boxes/); assert.match(login, /one-time-code/);
assert.match(login, /onPaste/); assert.match(login, /Backspace/);
console.log("otp-regression: ok");
