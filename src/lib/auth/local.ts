import { create } from "zustand";

type User = { id: string; name: string | null; email: string; role: "user" | "admin"; planId: string; emailVerified: boolean };

type AuthState = {
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<{ emailSent: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  requestOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, code: string) => Promise<void>;
};

export class AuthRequestError extends Error {
  code: string | null;
  constructor(message: string, code: string | null) { super(message); this.code = code; }
}

async function request(path: string, init?: RequestInit): Promise<{ user?: User | null; emailSent?: boolean }> {
  const response = await fetch(`/api/auth/${path}`, { credentials: "include", ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new AuthRequestError(typeof data.error === "string" ? data.error : "Authentication failed.", typeof data.code === "string" ? data.code : null);
  return data;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  hydrated: false,
  hydrate: async () => {
    try {
      const data = await request("session", { headers: {} });
      set({ user: data.user ?? null, hydrated: true });
    } catch {
      set({ user: null, hydrated: true });
    }
  },
  signUp: async (name, email, password) => {
    const data = await request("signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
    set({ user: data.user ?? null, hydrated: true });
    return { emailSent: data.emailSent !== false };
  },
  signIn: async (email, password) => {
    const data = await request("signin", { method: "POST", body: JSON.stringify({ email, password }) });
    set({ user: data.user ?? null, hydrated: true });
  },
  resendVerification: async (email) => {
    await request("verify/resend", { method: "POST", body: JSON.stringify({ email }) });
  },
  requestOtp: async (email) => {
    await request("otp-request", { method: "POST", body: JSON.stringify({ email }) });
  },
  verifyOtp: async (email, code) => {
    const data = await request("otp-verify", { method: "POST", body: JSON.stringify({ email, code }) });
    set({ user: data.user ?? null, hydrated: true });
  },
  signOut: async () => {
    await request("signout", { method: "POST", body: "{}" });
    set({ user: null, hydrated: true });
  },
}));
