import { timingSafeEqual } from "node:crypto";

// Email OTP policy (approved 2026-12-25): 6 digits, 10-minute expiry,
// max 5 verify attempts, single-use, 60s resend cooldown.
export const OTP_LENGTH = 6;
export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
const OTP_PBKDF2_ITERATIONS = 210_000;

export function generateOtpCode(): string {
  // Rejection sampling avoids modulo bias.
  const limit = 4_294_000_000; // largest multiple of 1e6 below 2^32
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return String(buf[0] % 1_000_000).padStart(OTP_LENGTH, "0");
}

function base64url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}
function fromBase64url(value: string): Uint8Array {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "===";
  const binary = atob(padded.slice(0, padded.length - (padded.length % 4)));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function derive(email: string, code: string, salt: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${email}:${code}`), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as unknown as BufferSource, iterations: OTP_PBKDF2_ITERATIONS, hash: "SHA-256" },
    key, 256,
  );
  return new Uint8Array(bits);
}

/** Salted PBKDF2 hash; plaintext code is never stored. */
export async function hashOtpCode(email: string, code: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const hash = await derive(email, code, salt);
  return `pbkdf2-sha256$${OTP_PBKDF2_ITERATIONS}$${base64url(salt)}$${base64url(hash)}`;
}

/** Constant-time compare of derived hashes. */
export async function verifyOtpCode(email: string, code: string, encoded: string): Promise<boolean> {
  const [algorithm, iterationsRaw, saltRaw, hashRaw] = encoded.split("$");
  if (algorithm !== "pbkdf2-sha256" || Number(iterationsRaw) !== OTP_PBKDF2_ITERATIONS || !saltRaw || !hashRaw) return false;
  const actual = Buffer.from(await derive(email, code, fromBase64url(saltRaw)));
  const expected = Buffer.from(fromBase64url(hashRaw));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function isValidOtpFormat(code: unknown): code is string {
  return typeof code === "string" && /^\d{6}$/.test(code);
}

/** Idempotent DDL, mirrored in migrations/005_email_otp.sql. Runtime
 *  ensure lets prod work once Resend env is added, no manual migration. */
export async function ensureOtpTable(sql: any): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS email_otps (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL,
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'sign_in' CHECK (purpose IN ('sign_in')),
      attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS email_otps_lookup_idx ON email_otps (lower(email), created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS email_otps_expiry_idx ON email_otps (expires_at)`;
}
