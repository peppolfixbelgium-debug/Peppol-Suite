import { useState } from "react";
import { useAuth } from "@/lib/auth/local";

export type AppMode = "simple" | "accountant";
const KEY = "peppol-suite-mode";

export function getStoredMode(userId?: string | null): AppMode | null {
  if (!userId) return null;
  try {
    const value = localStorage.getItem(`${KEY}:${userId}`);
    return value === "simple" || value === "accountant" ? value : null;
  } catch { return null; }
}

export function setStoredMode(userId: string | null | undefined, mode: AppMode) {
  if (!userId) return;
  try { localStorage.setItem(`${KEY}:${userId}`, mode); } catch { /* local preference only */ }
}

export function useAppMode() {
  const user = useAuth((s) => s.user);
  const [localMode, setLocalMode] = useState<AppMode | null>(null);
  const saved = getStoredMode(user?.id);
  const mode = localMode ?? saved ?? "simple";
  const chosen = Boolean(localMode ?? saved);
  const chooseMode = (next: AppMode) => { setLocalMode(next); setStoredMode(user?.id, next); };
  return { mode, chosen, chooseMode, user };
}
