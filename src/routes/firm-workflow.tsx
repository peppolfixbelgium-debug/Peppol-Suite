import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ClipboardList, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { listConversions, type ConversionRow } from "@/lib/peppol/conversions";
import { fetchQuota, type QuotaState } from "@/lib/peppol/quota";
import { useAuth } from "@/lib/auth/local";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/firm-workflow")({ component: FirmWorkflow });

type Client = { id: string; name: string };

const defaultClients: Client[] = [{ id: "all", name: "All clients" }];

const copy = {
  en: {
    kicker: "ACCOUNTANT / FIRM WORKFLOW",
    title: "Review work by client",
    sub: "A repeat-use workspace for accountants: switch client context, review recent conversions, and jump back into bulk processing.",
    client: "Client",
    allClients: "All clients",
    workspace: "Firm workspace",
    queue: "Review queue",
    ready: "Ready",
    issues: "Needs review",
    recent: "Recent activity",
    noActivity: "No conversion activity for this client yet.",
    bulk: "Process another batch",
    dashboard: "Account overview",
    usage: "Firm usage",
    conversions: "Conversions",
    bulkDocs: "Bulk documents",
    scoped: "Scoped to this signed-in account; client labels are local workspace metadata.",
    loading: "Loading workflow data…",
    signIn: "Sign in to use the firm workflow.",
  },
  fr: {
    kicker: "WORKFLOW COMPTABLE / CABINET",
    title: "Réviser le travail par client",
    sub: "Un espace de travail réutilisable pour les comptables : changer de client, revoir les conversions récentes et relancer le traitement par lot.",
    client: "Client",
    allClients: "Tous les clients",
    workspace: "Espace cabinet",
    queue: "File de révision",
    ready: "Prêtes",
    issues: "À vérifier",
    recent: "Activité récente",
    noActivity: "Aucune activité de conversion pour ce client.",
    bulk: "Traiter un autre lot",
    dashboard: "Compte",
    usage: "Utilisation du cabinet",
    conversions: "Conversions",
    bulkDocs: "Documents par lot",
    scoped: "Lié au compte connecté ; les noms de clients sont des métadonnées locales.",
    loading: "Chargement…",
    signIn: "Connectez-vous pour utiliser le workflow cabinet.",
  },
  nl: {
    kicker: "ACCOUNTANT / KANTOOR WORKFLOW",
    title: "Werk per klant beoordelen",
    sub: "Een herbruikbare werkruimte voor accountants: wissel van klant, bekijk recente conversies en start opnieuw met bulkverwerking.",
    client: "Klant",
    allClients: "Alle klanten",
    workspace: "Kantoorruimte",
    queue: "Reviewwachtrij",
    ready: "Klaar",
    issues: "Nakijken",
    recent: "Recente activiteit",
    noActivity: "Nog geen conversieactiviteit voor deze klant.",
    bulk: "Nieuwe batch verwerken",
    dashboard: "Account",
    usage: "Kantoorgebruik",
    conversions: "Conversies",
    bulkDocs: "Bulkenheden",
    scoped: "Gebonden aan dit account; klantnamen zijn lokale werkruimtemetadata.",
    loading: "Laden…",
    signIn: "Meld je aan om de kantoorworkflow te gebruiken.",
  },
} as const;

function FirmWorkflow() {
  const lang = usePrefs((s) => s.lang);
  const user = useAuth((s) => s.user);
  const tx = copy[lang];
  const [clients, setClients] = useState<Client[]>(defaultClients);
  const [selected, setSelected] = useState("all");
  const [rows, setRows] = useState<ConversionRow[]>([]);
  const [quota, setQuota] = useState<QuotaState>({ used: 0, limit: 0, remaining: 0 });
  const [loading, setLoading] = useState(false);
  // Keep the firm workflow and the dashboard's Firm Workspace on the same
  // account-scoped client list. The dashboard stores client names locally as
  // strings; the workflow adapts them into its selectable client shape.
  const storageKey = user ? `peppol-phase2-workspace:${user.id}` : null;

  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      const workspace = parsed && typeof parsed === "object" ? parsed as { clients?: unknown } : null;
      const rawClients = Array.isArray(workspace?.clients) ? workspace.clients : [];
      const clients = rawClients
        .filter((item): item is { id: string; name: string } => Boolean(item) && typeof item === "object" && typeof (item as { id?: unknown }).id === "string" && typeof (item as { name?: unknown }).name === "string")
        .map((item) => ({ id: item.id, name: item.name.trim() }))
        .filter((item) => item.name.length > 0);
      if (!clients.length) return;
      const next: Client[] = [{ id: "all", name: "All clients" }, ...clients.filter((client) => client.name !== "All clients")];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClients(next);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelected("all");
    } catch {
      // Keep deterministic defaults when local workspace metadata is unavailable.
    }
  }, [storageKey]);
  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    void Promise.all([
      listConversions().then(setRows).catch(() => setRows([])),
      fetchQuota().then(setQuota).catch(() => undefined),
    ]).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!storageKey) return;
    try { window.localStorage.setItem(storageKey, JSON.stringify(clients)); } catch { /* local-only enhancement */ }
  }, [clients, storageKey]);

  const selectedClient = clients.find((client) => client.id === selected) ?? clients[0];
  const scopedRows = useMemo(() => selected === "all" ? rows : rows.filter((row) => row.customer === selectedClient?.name || row.supplier === selectedClient?.name), [rows, selected, selectedClient?.name]);
  const reviewRows = useMemo(() => scopedRows.slice(0, 8), [scopedRows]);
  const readyCount = reviewRows.filter((row) => row.status === "ok").length;
  const issueCount = reviewRows.length - readyCount;

  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><Users className="mx-auto size-8 text-accent" /><h1 className="mt-4 font-display text-3xl">{tx.workspace}</h1><p className="mt-2 text-muted">{tx.signIn}</p><Button asChild className="mt-6"><Link to="/login">Sign in</Link></Button></main>;

  return <main className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{tx.kicker}</p><h1 className="mt-2 font-display text-4xl tracking-tight">{tx.title}</h1><p className="mt-2 max-w-3xl text-muted">{tx.sub}</p></div>
      <div className="flex gap-2"><Button asChild variant="outline"><Link to="/dashboard">{tx.dashboard}</Link></Button><Button asChild><Link to="/bulk">{tx.bulk}<ArrowRight className="size-4" /></Link></Button></div>
    </div>

    <section className="mt-8 grid gap-4 lg:grid-cols-[.8fr_1.2fr]">
      <div className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center gap-2"><Users className="size-5 text-accent" /><h2 className="font-display text-xl">{tx.workspace}</h2></div>
        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="firm-client">{tx.client}</label>
        <select id="firm-client" value={selectedClient.id} onChange={(event) => setSelected(event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-3 text-sm">
          {clients.map((client) => <option key={client.id} value={client.id}>{client.id === "all" ? tx.allClients : client.name}</option>)}
        </select>
        <p className="mt-3 text-xs text-muted">{tx.scoped}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs text-muted">{tx.ready}</p><p className="mt-1 font-display text-2xl">{readyCount}</p></div>
          <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs text-muted">{tx.issues}</p><p className="mt-1 font-display text-2xl">{issueCount}</p></div>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center gap-2"><ClipboardList className="size-5 text-accent" /><h2 className="font-display text-xl">{tx.queue}</h2></div>
        {loading ? <p className="mt-5 text-sm text-muted">{tx.loading}</p> : reviewRows.length ? <div className="mt-4 space-y-2">{reviewRows.map((row) => <div key={row.id} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-3"><div className="min-w-0"><p className="truncate font-medium">{row.invoice_id}</p><p className="mt-0.5 truncate text-xs text-muted">{row.supplier} → {row.customer}</p></div><span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold">{row.status === "ok" ? <CheckCircle2 className="size-4 text-accent" /> : null}{row.status === "ok" ? tx.ready : tx.issues}</span></div>)}</div> : <p className="mt-5 text-sm text-muted">{tx.noActivity}</p>}
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-border bg-elevated p-5">
      <h2 className="font-display text-xl">{tx.usage}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-border bg-surface p-4"><p className="text-sm text-muted">{tx.conversions}</p><p className="mt-1 font-display text-2xl">{quota.used.toLocaleString()} / {quota.limit.toLocaleString()}</p></div><div className="rounded-xl border border-border bg-surface p-4"><p className="text-sm text-muted">{tx.bulkDocs}</p><p className="mt-1 font-display text-2xl">{(quota.bulkUsed ?? 0).toLocaleString()} / {(quota.bulkLimit ?? 0).toLocaleString()}</p></div></div>
    </section>
  </main>;
}
