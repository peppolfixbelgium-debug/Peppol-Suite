import { createFileRoute } from "@tanstack/react-router";
import { Building2, CheckCircle2, ClipboardList, Plus, Users } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/workspace")({ component: WorkspacePage });

type Client = { id: string; name: string; email: string; status: "active" | "review" };
type Workspace = { name: string; clients: Client[] };

const KEY = "peppol-phase2-workspace";
const copy = {
  en: { kicker:"Firm workspace · Phase 2", title:"Accountant workspace", sub:"A lightweight firm workflow foundation for repeat invoice processing. Data stays in this browser while the workspace model is validated.", firm:"Firm workspace", clients:"Clients", review:"Review queue", active:"Active clients", pending:"Needs review", add:"Add client", name:"Client name", email:"Contact email", addNow:"Add", empty:"No clients yet.", usage:"Usage visibility", refresh:"Refresh", docs:"documents used", local:"Preview-only local workspace" },
  fr: { kicker:"Espace cabinet · Phase 2", title:"Espace comptable", sub:"Une base légère pour le traitement répété des factures. Les données restent dans ce navigateur pendant la validation du modèle.", firm:"Espace cabinet", clients:"Clients", review:"File de contrôle", active:"Clients actifs", pending:"À contrôler", add:"Ajouter un client", name:"Nom du client", email:"E-mail", addNow:"Ajouter", empty:"Aucun client.", usage:"Visibilité de l'utilisation", refresh:"Actualiser", docs:"documents utilisés", local:"Espace local de prévisualisation" },
  nl: { kicker:"Kantoorwerkruimte · Phase 2", title:"Accountantswerkruimte", sub:"Een lichte basis voor herhaalde factuurverwerking. Gegevens blijven in deze browser terwijl het werkruimtemodel wordt gevalideerd.", firm:"Kantoorwerkruimte", clients:"Klanten", review:"Controlewachtrij", active:"Actieve klanten", pending:"Te controleren", add:"Klant toevoegen", name:"Klantnaam", email:"Contact-e-mail", addNow:"Toevoegen", empty:"Nog geen klanten.", usage:"Gebruiksoverzicht", refresh:"Vernieuwen", docs:"gebruikte documenten", local:"Lokale preview-werkruimte" },
} as const;

type Usage = { conversions: { used:number; limit:number }; bulk: { used:number; limit:number } };

type UsageMetric = [string, { used: number; limit: number }];

function WorkspacePage() {
  const lang = usePrefs((s) => s.lang);
  const tx = copy[lang];
  const user = useAuth((s) => s.user);
  const [workspace, setWorkspace] = useState<Workspace>({ name: "My firm", clients: [] });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [usage, setUsage] = useState<Usage | null>(null);
  const storageKey = user ? `${KEY}:${user.id}` : null;

  useEffect(() => {
    try { const raw = storageKey ? localStorage.getItem(storageKey) : null; if (raw) { // eslint-disable-next-line react-hooks/set-state-in-effect
      setWorkspace(JSON.parse(raw) as Workspace);
    } } catch { /* local-only enhancement */ }
    if (user) void fetch("/api/usage", { credentials: "include" }).then((r) => r.ok ? r.json() as Promise<Usage> : null).then(setUsage).catch(() => setUsage(null));
  }, [user, storageKey]);

  function persist(next: Workspace) { setWorkspace(next); if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next)); }
  function addClient() {
    const trimmed = name.trim();
    if (!trimmed) return;
    persist({ ...workspace, clients: [...workspace.clients, { id: crypto.randomUUID(), name: trimmed, email: email.trim(), status: "review" }] });
    setName(""); setEmail("");
  }
  function activate(id: string) { persist({ ...workspace, clients: workspace.clients.map((client) => client.id === id ? { ...client, status: "active" } : client) }); }

  const active = useMemo(() => workspace.clients.filter((c) => c.status === "active").length, [workspace.clients]);
  const pending = workspace.clients.length - active;
  const usageMetrics: UsageMetric[] = usage ? [["Conversions", usage.conversions], ["Bulk", usage.bulk]] : [];

  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><Users className="mx-auto size-8 text-accent" /><h1 className="mt-4 font-display text-3xl">{tx.title}</h1><p className="mt-2 text-muted">Sign in to use the firm workspace. Workspace metadata is scoped to your signed-in account.</p><Button asChild className="mt-6"><a href="/login">Sign in</a></Button></main>;

  return <main className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{tx.kicker}</p><h1 className="mt-2 font-display text-4xl tracking-tight">{tx.title}</h1><p className="mt-3 max-w-3xl text-muted">{tx.sub}</p></div>
      <span className="rounded-full border border-border px-3 py-1 text-xs text-muted">{tx.local}</span>
    </div>
    <section className="mt-8 grid gap-4 sm:grid-cols-3">
      <Metric icon={<Building2 className="size-4" />} label={tx.firm} value={workspace.name} />
      <Metric icon={<Users className="size-4" />} label={tx.active} value={String(active)} />
      <Metric icon={<ClipboardList className="size-4" />} label={tx.pending} value={String(pending)} />
    </section>
    <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <div className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center justify-between"><div><h2 className="font-display text-2xl">{tx.clients}</h2><p className="mt-1 text-sm text-muted">{tx.review}</p></div></div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row"><input value={name} onChange={(e)=>setName(e.target.value)} placeholder={tx.name} className="min-w-0 flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm" /><input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder={tx.email} className="min-w-0 flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm" /><Button type="button" onClick={addClient} disabled={!name.trim()}><Plus className="size-4" />{tx.add}</Button></div>
        <div className="mt-5 divide-y divide-border rounded-xl border border-border">{workspace.clients.length ? workspace.clients.map((client) => <div key={client.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium">{client.name}</p><p className="text-xs text-muted">{client.email || "—"}</p></div><div className="flex items-center gap-2">{client.status === "active" ? <span className="inline-flex items-center gap-1 text-xs text-accent"><CheckCircle2 className="size-3.5" />{tx.active}</span> : <Button type="button" variant="outline" size="sm" onClick={()=>activate(client.id)}>{tx.addNow}</Button>}</div></div>) : <p className="p-6 text-sm text-muted">{tx.empty}</p>}</div>
      </div>
      <aside className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center justify-between gap-3"><h2 className="font-display text-2xl">{tx.usage}</h2><Button type="button" variant="outline" size="sm" onClick={()=>{ if(user) void fetch("/api/usage",{credentials:"include"}).then(r=>r.json()).then(setUsage).catch(()=>undefined); }}>{tx.refresh}</Button></div>
        {usage ? <div className="mt-5 space-y-4">{usageMetrics.map(([label,d]) => <div key={label} className="rounded-xl border border-border bg-surface p-4"><div className="flex justify-between text-sm"><span>{label}</span><span>{d.used.toLocaleString()} / {d.limit.toLocaleString()}</span></div><div className="mt-2 h-2 rounded-full bg-border"><div className="h-full rounded-full bg-accent" style={{width:`${Math.min(100,(d.used/Math.max(1,d.limit))*100)}%`}} /></div><p className="mt-2 text-xs text-muted">{d.used.toLocaleString()} {tx.docs}</p></div>)}</div> : <p className="mt-5 text-sm text-muted">Sign in to see current usage.</p>}
        <div className="mt-6 rounded-xl bg-accent-soft p-4 text-sm"><p className="font-medium">{tx.review}</p><p className="mt-1 text-muted">Clients marked for review can be routed into the existing converter/bulk workflow next.</p></div>
      </aside>
    </section>
  </main>;
}

function Metric({ icon, label, value }: { icon: ReactNode; label:string; value:string }) { return <div className="rounded-2xl border border-border bg-elevated p-4"><div className="flex items-center gap-2 text-xs text-muted">{icon}{label}</div><p className="mt-2 font-display text-2xl">{value}</p></div>; }
