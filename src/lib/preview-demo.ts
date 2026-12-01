/**
 * Preview-only demo session for visual and workflow reviews.
 *
 * The allowlist is intentionally the branch alias, not a generic *.vercel.app
 * pattern. This guard fails closed on production and on all other hosts.
 */
const PREVIEW_HOST = "peppol-suite-git-preview-ui-refinement-v1-peppol-fix.vercel.app";
const SESSION_KEY = "peppol-suite-preview-demo-session";
const USER_ID = "preview-demo-user";

export type PreviewDemoUser = {
  id: string;
  name: string;
  email: string;
  role: "user";
  planId: "business";
  emailVerified: true;
  isDemo: true;
};

export const PREVIEW_DEMO_USER: PreviewDemoUser = {
  id: USER_ID,
  name: "Alex Morgan",
  email: "alex.morgan@example.test",
  role: "user",
  planId: "business",
  emailVerified: true,
  isDemo: true,
};

export function isPreviewDemoHost(): boolean {
  return typeof window !== "undefined" && window.location.hostname === PREVIEW_HOST;
}

export function isPreviewDemoActive(): boolean {
  if (!isPreviewDemoHost()) return false;
  try {
    return window.localStorage.getItem(SESSION_KEY) === "active";
  } catch {
    return false;
  }
}

export function activatePreviewDemo(): PreviewDemoUser {
  if (!isPreviewDemoHost()) {
    throw new Error("Preview demo mode is only available on the isolated Peppol Suite preview.");
  }
  window.localStorage.setItem(SESSION_KEY, "active");

  // Give the Accountant workspace useful sample content on first entry.
  const workspaceKey = `peppol-phase2-workspace:${USER_ID}`;
  if (!window.localStorage.getItem(workspaceKey)) {
    window.localStorage.setItem(workspaceKey, JSON.stringify({
      name: "Morgan & Co. Accountancy",
      clients: [
        { id: "demo-client-northline", name: "Northline Studio BV", email: "finance@northline.example.test" },
        { id: "demo-client-asteria", name: "Asteria Consulting BV", email: "accounts@asteria.example.test" },
        { id: "demo-client-delta", name: "Delta Office Services BV", email: "billing@delta.example.test" },
      ],
      selectedClientId: "demo-client-northline",
    }));
  }
  return PREVIEW_DEMO_USER;
}

export function deactivatePreviewDemo(): void {
  if (!isPreviewDemoHost()) return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // A demo session is only a local preview convenience.
  }
}

export function getPreviewDemoUsage(): { conversions: number; bulk: number } {
  if (!isPreviewDemoActive()) return { conversions: 0, bulk: 0 };
  try {
    const raw = window.localStorage.getItem("peppol-suite-preview-demo-usage");
    if (!raw) return { conversions: 4, bulk: 2 };
    const value = JSON.parse(raw) as { conversions?: unknown; bulk?: unknown };
    return {
      conversions: Math.max(0, Number(value.conversions) || 0),
      bulk: Math.max(0, Number(value.bulk) || 0),
    };
  } catch {
    return { conversions: 4, bulk: 2 };
  }
}

export function incrementPreviewDemoUsage(kind: "conversion" | "bulk"): { conversions: number; bulk: number } {
  const usage = getPreviewDemoUsage();
  const next = { ...usage, [kind === "conversion" ? "conversions" : "bulk"]: usage[kind === "conversion" ? "conversions" : "bulk"] + 1 };
  try {
    window.localStorage.setItem("peppol-suite-preview-demo-usage", JSON.stringify(next));
  } catch {
    // Preview usage is intentionally local-only.
  }
  return next;
}
