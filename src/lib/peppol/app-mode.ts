import { useEffect, useState } from "react";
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
  const [mode, setMode] = useState<AppMode>("simple");
  const [chosen, setChosen] = useState(false);
  useEffect(() => {
    if (!user) { setMode("simple"); setChosen(false); return; }
    const saved = getStoredMode(user.id);
    setMode(saved ?? "simple");
    setChosen(Boolean(saved));
  }, [user]);
  const chooseMode = (next: AppMode) => { setMode(next); setChosen(true); setStoredMode(user?.id, next); };
  return { mode, chosen, chooseMode, user };
}
