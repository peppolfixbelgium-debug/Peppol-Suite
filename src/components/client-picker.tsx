
import { useAuth } from "@/lib/auth/local";
import { usePrefs } from "@/lib/peppol/prefs";
import { getWorkspaceClients, setSelectedWorkspaceClient, type WorkspaceClient } from "@/lib/peppol/client-workspace";
import { CustomSelect } from "@/components/ui/custom-select";

export function ClientPicker({ value, onChange, allowNone = true }: { value: WorkspaceClient | null; onChange: (client: WorkspaceClient | null) => void; allowNone?: boolean }) {
  const user = useAuth((s) => s.user);
  const lang = usePrefs((s) => s.lang);
  const clients = user ? getWorkspaceClients(user.id) : [];
  if (!user || clients.length === 0) return <p className="text-xs text-muted">{lang === "fr" ? "Aucun client enregistré dans ce navigateur. Vous pouvez continuer sans client ou passer en mode Comptable pour en ajouter un." : lang === "nl" ? "Geen opgeslagen klanten in deze browser. U kunt zonder klant doorgaan of naar de Accountantsmodus gaan om er een toe te voegen." : "No saved clients in this browser. You can continue without a client or switch to Accountant mode to add one."}</p>;
  return <div className="rounded-xl border border-border bg-surface p-4">
    <label htmlFor="client-picker" className="text-sm font-medium">{lang === "fr" ? "Client (facultatif)" : lang === "nl" ? "Klant (optioneel)" : "Client (optional)"}</label>
    <CustomSelect id="client-picker" className="mt-2" triggerClassName="bg-elevated" value={value?.id ?? ""} onChange={(next) => { const client = clients.find((c) => c.id === next) ?? null; setSelectedWorkspaceClient(user.id, client?.id ?? null); onChange(client); }} options={[...(allowNone ? [{ value: "", label: lang === "fr" ? "Continuer sans client" : lang === "nl" ? "Doorgaan zonder klant" : "Continue without client" }] : []), ...clients.map((c) => ({ value: c.id, label: c.name }))]} />
  </div>;
}

export function suggestedClient(clients: WorkspaceClient[], customerName: string): WorkspaceClient | null {
  const needle = customerName.trim().toLowerCase();
  if (!needle) return null;
  return clients.find((c) => c.name.trim().toLowerCase() === needle) ?? null;
}
