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

export function getSelectedWorkspaceClientId(userId?: string | null): string | null {\n  if (!userId) return null;\n  try {\n    const raw = localStorage.getItem(`${KEY}:${userId}`);\n    if (!raw) return null;\n    const parsed = JSON.parse(raw) as { selectedClientId?: unknown };\n    return typeof parsed.selectedClientId === "string" ? parsed.selectedClientId : null;\n  } catch { return null; }\n}\n\nexport function setSelectedWorkspaceClient(userId: string | null | undefined, clientId: string | null) {\n  if (!userId) return;\n  try {\n    const raw = localStorage.getItem(`${KEY}:${userId}`);\n    const parsed = raw ? JSON.parse(raw) as { name?: string; clients?: WorkspaceClient[]; selectedClientId?: string | null } : { clients: [] as WorkspaceClient[] };\n    localStorage.setItem(`${KEY}:${userId}`, JSON.stringify({ name: "My Workspace", clients: Array.isArray(parsed.clients) ? parsed.clients : [], selectedClientId: clientId }));\n  } catch { /* local-only workspace */ }\n}\n\nexport function saveWorkspaceClients(userId: string | null | undefined, clients: WorkspaceClient[]) {
  if (!userId) return;
  try {\n    const selectedClientId = getSelectedWorkspaceClientId(userId);\n    localStorage.setItem(`${KEY}:${userId}`, JSON.stringify({ name: "My Workspace", clients, selectedClientId: selectedClientId && clients.some((client) => client.id === selectedClientId) ? selectedClientId : null }));\n  } catch { /* local-only workspace */ }
}
