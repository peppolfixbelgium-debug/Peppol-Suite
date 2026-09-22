export type WorkspaceClient = { id: string; name: string; email?: string };
const KEY = "peppol-phase2-workspace";

export function getWorkspaceClients(userId?: string | null): WorkspaceClient[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${KEY}:${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { clients?: WorkspaceClient[]; selectedClientId?: string | null };
    return Array.isArray(parsed.clients) ? parsed.clients.filter((c) => typeof c?.id === "string" && typeof c?.name === "string") : [];
  } catch { return []; }
}

export function getSelectedWorkspaceClientId(userId?: string | null): string | null {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(`${KEY}:${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { selectedClientId?: unknown };
    return typeof parsed.selectedClientId === "string" ? parsed.selectedClientId : null;
  } catch { return null; }
}

export function setSelectedWorkspaceClient(userId: string | null | undefined, clientId: string | null) {
  if (!userId) return;
  try {
    const raw = localStorage.getItem(`${KEY}:${userId}`);
    const parsed = raw ? JSON.parse(raw) as { name?: string; clients?: WorkspaceClient[]; selectedClientId?: string | null } : { clients: [] as WorkspaceClient[] };
    localStorage.setItem(`${KEY}:${userId}`, JSON.stringify({ name: "My Workspace", clients: Array.isArray(parsed.clients) ? parsed.clients : [], selectedClientId: clientId }));
  } catch { /* local-only workspace */ }
}

export function saveWorkspaceClients(userId: string | null | undefined, clients: WorkspaceClient[]) {
  if (!userId) return;
  try {
    const selectedClientId = getSelectedWorkspaceClientId(userId);
    localStorage.setItem(`${KEY}:${userId}`, JSON.stringify({ name: "My Workspace", clients, selectedClientId: selectedClientId && clients.some((client) => client.id === selectedClientId) ? selectedClientId : null }));
  } catch { /* local-only workspace */ }
}
