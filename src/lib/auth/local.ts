import { create } from "zustand";
import { activatePreviewDemo, deactivatePreviewDemo, isPreviewDemoActive, isPreviewDemoHost, PREVIEW_DEMO_USER } from "@/lib/preview-demo";

type User = { id: string; name: string | null; email: string; role: "user" | "admin"; planId: string; emailVerified: boolean; isDemo?: boolean };

type AuthState = {
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  enterDemo: () => void;
};

async function request(path: string, init?: RequestInit): Promise<{ user?: User | null }> {
  const response = await fetch(`/api/auth/${path}`, { credentials: "include", ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Authentication failed.");
  return data;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  hydrated: false,
  hydrate: async () => {
    if (isPreviewDemoActive()) { set({ user: PREVIEW_DEMO_USER, hydrated: true }); return; }
    if (isPreviewDemoHost()) { set({ user: null, hydrated: true }); return; }
    try {
      const data = await request("session", { headers: {} });
      set({ user: data.user ?? null, hydrated: true });
    } catch {
      set({ user: null, hydrated: true });
    }
  },
  signUp: async (name, email, password) => {
    if (isPreviewDemoHost()) throw new Error("Real account creation is disabled in this isolated preview. Enter the demo workspace instead.");
    const data = await request("signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
    set({ user: data.user ?? null, hydrated: true });
  },
  signIn: async (email, password) => {
    if (isPreviewDemoHost()) throw new Error("Real sign-in is disabled in this isolated preview. Enter the demo workspace instead.");
    const data = await request("signin", { method: "POST", body: JSON.stringify({ email, password }) });
    set({ user: data.user ?? null, hydrated: true });
  },
  signOut: async () => {
    if (isPreviewDemoActive()) {
      deactivatePreviewDemo();
      set({ user: null, hydrated: true });
      return;
    }
    await request("signout", { method: "POST", body: "{}" });
    set({ user: null, hydrated: true });
  },
  enterDemo: () => {
    const user = activatePreviewDemo();
    set({ user, hydrated: true });
  },
}));
