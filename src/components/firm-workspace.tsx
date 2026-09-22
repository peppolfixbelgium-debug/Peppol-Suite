import { useEffect, useMemo, useState } from "react";
import { Users, CheckCircle2, AlertTriangle } from "lucide-react";
import type { ConversionRow } from "@/lib/peppol/conversions";
import { usePrefs } from "@/lib/peppol/prefs";
import { useAuth } from "@/lib/auth/local";

type Props = { rows: ConversionRow[] };
const KEY = "peppol-phase2-workspace";
const DEFAULT_CLIENTS = ["My workspace"];

const copy = {
  en: { title: "Firm workspace", sub: "Keep client labels and review counts together for repeat processing.", client: "Client", select: "Select client", addPlaceholder: "New client name", add: "Add client", active: "Active client", ready: "Ready", review: "Needs review", note: "Client labels are stored locally in this browser during Phase 2 preview." },
  fr: { title: "Espace cabinet", sub: "Regroupez les clients et les éléments à contrôler pour les traitements répétés.", client: "Client", select: "Sélectionner un client", addPlaceholder: "Nom du nouveau client", add: "Ajouter", active: "Client actif", ready: "Prêtes", review: "À contrôler", note: "Les libellés clients sont stockés localement dans ce navigateur pendant la prévisualisation Phase 2." },
  nl: { title: "Kantoorwerkruimte", sub: "Houd klanten en te controleren elementen samen voor herhaalde verwerking.", client: "Klant", select: "Klant selecteren", addPlaceholder: "Naam nieuwe klant", add: "Klant toevoegen", active: "Actieve klant", ready: "Klaar", review: "Controle nodig", note: "Klantlabels worden lokaal in deze browser opgeslagen tijdens de Phase 2-preview." },
} as const;

export function FirmWorkspace({ rows }: Props) {
  const lang = usePrefs((s) => s.lang);
  const { user } = useAuth();
  const tx = copy[lang];
  const [clients, setClients] = useState<string[]>(DEFAULT_CLIENTS);
  const [active, setActive] = useState<string>(DEFAULT_CLIENTS[0]!);
  const [draft, setDraft] = useState("");
  const storageKey = user ? `${KEY}:${user.id}` : null;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClients(DEFAULT_CLIENTS);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(DEFAULT_CLIENTS[0]!);
    if (!storageKey) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved: unknown = JSON.parse(raw);
      if (Array.isArray(saved) && saved.every((v) => typeof v === "string") && saved.length) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setClients(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActive(saved[0]!);
      }
    } catch {
      // Ignore malformed local workspace state.
    }
  }, [storageKey]);

  function save(next: string[]) {
    setClients(next);
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
  }

  function addClient() {
    const name = draft.trim();
    if (!name || clients.some((client) => client.toLowerCase() === name.toLowerCase())) return;
    const next = [...clients, name];
    save(next);
    setActive(name);
    setDraft("");
  }

  const reviewCount = useMemo(() => rows.filter((row) => row.status !== "ok").length, [rows]);
  const readyCount = rows.length - reviewCount;

  return (
    <section className="mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-5" aria-label={tx.title}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><Users className="size-5 text-accent" /><h2 className="font-display text-2xl">{tx.title}</h2></div>
          <p className="mt-1 text-sm text-muted">{tx.sub}</p>
        </div>
        <label className="flex items-center gap-2 text-sm"><span className="text-muted">{tx.client}</span><select aria-label={tx.client} value={active} onChange={(e) => setActive(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2"><option value="" disabled>{tx.select}</option>{clients.map((client) => <option key={client}>{client}</option>)}</select></label>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row"><input aria-label={tx.addPlaceholder} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addClient(); }} placeholder={tx.addPlaceholder} className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm" /><button type="button" onClick={addClient} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white">{tx.add}</button></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs uppercase tracking-wide text-muted">{tx.active}</p><p className="mt-1 font-medium">{active}</p></div>
        <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs uppercase tracking-wide text-muted">{tx.ready}</p><p className="mt-1 flex items-center gap-1.5 font-medium"><CheckCircle2 className="size-4 text-accent" />{readyCount}</p></div>
        <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs uppercase tracking-wide text-muted">{tx.review}</p><p className="mt-1 flex items-center gap-1.5 font-medium"><AlertTriangle className="size-4" />{reviewCount}</p></div>
      </div>
      <p className="mt-3 text-xs text-muted">{tx.note}</p>
    </section>
  );
}
