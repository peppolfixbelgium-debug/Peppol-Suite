
import { useAuth } from "@/lib/auth/local";
import { usePrefs } from "@/lib/peppol/prefs";
import { getWorkspaceClients, setSelectedWorkspaceClient, type WorkspaceClient } from "@/lib/peppol/client-workspace";

export function ClientPicker({ value, onChange, allowNone = true }: { value: WorkspaceClient | null; onChange: (client: WorkspaceClient | null) => void; allowNone?: boolean }) {
  const user = useAuth((s) => s.user);
  const lang = usePrefs((s) => s.lang);
  const clients = user ? getWorkspaceClients(user.id) : [];
  if (!user || clients.length === 0) return <p className="text-xs text-muted">{lang === "fr" ? "Aucun client enregistré dans ce navigateur. Vous pouvez continuer sans client ou passer en mode Comptable pour en ajouter un." : lang === "nl" ? "Geen opgeslagen klanten in deze browser. U kunt zonder klant doorgaan of naar de Accountantsmodus gaan om er een toe te voegen." : "No saved clients in this browser. You can continue without a client or switch to Accountant mode to add one."}</p>;
  return <div className="rounded-xl border border-border bg-surface p-4">
    <label htmlFor="client-picker" className="text-sm font-medium">{lang === "fr" ? "Client (facultatif)" : lang === "nl" ? "Klant (optioneel)" : "Client (optional)"}</label>
    <select id="client-picker" value={value?.id ?? ""} onChange={(e) => { const client = clients.find((c) => c.id === e.target.value) ?? null; setSelectedWorkspaceClient(user.id, client?.id ?? null); onChange(client); }} className="mt-2 w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm">
      {allowNone ? <option value="">{lang === "fr" ? "Continuer sans client" : lang === "nl" ? "Doorgaan zonder klant" : "Continue without client"}</option> : null}
      {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  </div>;
}

export function suggestedClient(clients: WorkspaceClient[], customerName: string): WorkspaceClient | null {
  const needle = customerName.trim().toLowerCase();
  if (!needle) return null;
  return clients.find((c) => c.name.trim().toLowerCase() === needle) ?? null;
}
