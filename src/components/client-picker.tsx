import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/local";
import { getWorkspaceClients, type WorkspaceClient } from "@/lib/peppol/client-workspace";

export function ClientPicker({ value, onChange, allowNone = true }: { value: WorkspaceClient | null; onChange: (client: WorkspaceClient | null) => void; allowNone?: boolean }) {
  const user = useAuth((s) => s.user);
  const [clients, setClients] = useState<WorkspaceClient[]>([]);
  useEffect(() => { if (user) setClients(getWorkspaceClients(user.id)); }, [user]);
  if (!user || clients.length === 0) return <p className="text-xs text-muted">No saved clients in this browser. You can continue without a client or switch to Accountant mode to add one.</p>;
  return <div className="rounded-xl border border-border bg-surface p-4">
    <label htmlFor="client-picker" className="text-sm font-medium">Client (optional)</label>
    <select id="client-picker" value={value?.id ?? ""} onChange={(e) => onChange(clients.find((c) => c.id === e.target.value) ?? null)} className="mt-2 w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm">
      {allowNone ? <option value="">Continue without client</option> : null}
      {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  </div>;
}

export function suggestedClient(clients: WorkspaceClient[], customerName: string): WorkspaceClient | null {
  const needle = customerName.trim().toLowerCase();
  if (!needle) return null;
  return clients.find((c) => c.name.trim().toLowerCase() === needle) ?? null;
}
