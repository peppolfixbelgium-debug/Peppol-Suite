-- Email OTP sign-in / verification (2026-12-25). Idempotent.
-- Codes are stored only as salted PBKDF2 hashes, never plaintext.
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
);
CREATE INDEX IF NOT EXISTS email_otps_lookup_idx ON email_otps (lower(email), created_at DESC);
CREATE INDEX IF NOT EXISTS email_otps_expiry_idx ON email_otps (expires_at);
