import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Plus, Users, AlertTriangle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";
import { getSelectedWorkspaceClientId, getWorkspaceClients, saveWorkspaceClients, type WorkspaceClient } from "@/lib/peppol/client-workspace";
import { useAppMode } from "@/lib/peppol/app-mode";

export const Route = createFileRoute("/workspace")({ component: WorkspacePage });

function WorkspacePage() {
  const user = useAuth((s) => s.user);
  const { mode } = useAppMode();
  const [refresh, setRefresh] = useState(0);
  void refresh;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const clients = user ? getWorkspaceClients(user.id) : [];
  const selectedClientId = user ? getSelectedWorkspaceClientId(user.id) : null;

  function addClient() {
    const value = name.trim();
    if (!value || !user) return;
    const next = [...clients, { id: crypto.randomUUID(), name: value, email: email.trim() || undefined }];
    saveWorkspaceClients(user.id, next);
    setRefresh((value) => value + 1);
    setName("");
    setEmail("");
  }

  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><Users className="mx-auto size-8 text-accent" /><h1 className="mt-4 font-display text-3xl">Accountant Workspace</h1><p className="mt-2 text-muted">Sign in to manage multiple clients.</p></main>;
  if (mode !== "accountant") return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-3xl">Accountant Workspace</h1><p className="mt-3 text-muted">Switch to Accountant mode from the header to use client workspace.</p></main>;

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Accountant / Firm</p><h1 className="mt-2 font-display text-4xl tracking-tight">My Workspace</h1><p className="mt-3 max-w-2xl text-muted">Choose a client, then process invoices with the same converter. Your selected client is remembered on this browser/device.</p></div>
      <Button asChild><Link to="/converter">Process invoice <ArrowRight className="size-4" /></Link></Button>
    </div>

    <div className="mt-6 rounded-2xl border-2 border-accent/40 bg-accent/5 p-5"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-accent" /><div><p className="text-lg font-bold">Your workspace is stored only in this browser/device</p><p className="mt-1 text-sm text-muted">Your client list and selected client are stored locally in this browser. Clearing browser/site data or changing browser/device may remove them. Peppol Suite does not use this workspace as a permanent client database.</p></div></div></div>

    <section className="mt-6 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex items-center gap-2"><Users className="size-5 text-accent" /><h2 className="font-display text-2xl">Clients</h2><span className="ml-auto text-xs text-muted">{clients.length} {clients.length === 1 ? "client" : "clients"}</span></div>
      <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Client name" className="rounded-md border border-border bg-surface px-3 py-2 text-sm" /><input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Contact email (optional)" className="rounded-md border border-border bg-surface px-3 py-2 text-sm" /><Button onClick={addClient} disabled={!name.trim()}><Plus className="size-4" />Add client</Button></div>

      <div className="mt-5 grid gap-3">
        {clients.length ? clients.map((client: WorkspaceClient) => {
          const selected = client.id === selectedClientId;
          return <article key={client.id} className={`rounded-xl border p-4 ${selected ? "border-accent bg-accent/5" : "border-border bg-surface"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><div className="flex items-center gap-2"><p className="font-semibold break-words">{client.name}</p>{selected ? <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-1 text-[11px] font-semibold text-accent"><Check className="size-3" />Selected</span> : null}</div><p className="mt-1 text-xs text-muted">{client.email || "No contact email"}</p></div>
              <span className="text-xs text-muted">Client</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm"><Link to="/converter" search={{ client: client.id }}>Process this client <ArrowRight className="size-4" /></Link></Button>
              {selected ? <span className="inline-flex items-center rounded-md border border-border px-3 py-2 text-xs text-muted">Currently selected</span> : null}
            </div>
          </article>;
        }) : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted">No clients yet. Add a client before processing client-specific work.</p>}
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-border bg-surface p-5"><h2 className="font-display text-xl">How client assignment works</h2><p className="mt-2 text-sm text-muted">You can select a client before upload. After PDF extraction, Peppol Suite may suggest a matching client from invoice information. You always confirm the suggestion, choose another saved client, add a client, or continue without a client.</p></section>
  </main>;
}
