export type WorkspaceClient = { id: string; name: string; email?: string };
const KEY = "peppol-phase2-workspace";

export function getWorkspaceClients(userId?: string | null): WorkspaceClient[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${KEY}:${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { clients?: WorkspaceClient[] };
    return Array.isArray(parsed.clients) ? parsed.clients.filter((c) => typeof c?.id === "string" && typeof c?.name === "string") : [];
  } catch { return []; }
}

export function saveWorkspaceClients(userId: string | null | undefined, clients: WorkspaceClient[]) {
  if (!userId) return;
  try { localStorage.setItem(`${KEY}:${userId}`, JSON.stringify({ name: "My Workspace", clients })); } catch { /* local-only workspace */ }
}
