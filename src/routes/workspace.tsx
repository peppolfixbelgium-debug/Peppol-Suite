import { createFileRoute } from "@tanstack/react-router";
import { Plus, Users, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";
import { getWorkspaceClients, saveWorkspaceClients, type WorkspaceClient } from "@/lib/peppol/client-workspace";
import { useAppMode } from "@/lib/peppol/app-mode";

export const Route = createFileRoute("/workspace")({ component: WorkspacePage });

function WorkspacePage() {
  const user = useAuth((s) => s.user);
  const { mode } = useAppMode();
  const [clients, setClients] = useState<WorkspaceClient[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => { if (user) setClients(getWorkspaceClients(user.id)); }, [user]);

  function addClient() {
    const value = name.trim();
    if (!value || !user) return;
    const next = [...clients, { id: crypto.randomUUID(), name: value, email: email.trim() || undefined }];
    setClients(next); saveWorkspaceClients(user.id, next); setName(""); setEmail("");
  }

  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><Users className="mx-auto size-8 text-accent" /><h1 className="mt-4 font-display text-3xl">Accountant Workspace</h1><p className="mt-2 text-muted">Sign in to manage multiple clients.</p></main>;
  if (mode !== "accountant") return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-3xl">Accountant Workspace</h1><p className="mt-3 text-muted">Switch to Accountant mode from the header to use client workspace.</p></main>;

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:py-12">
    <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Accountant / Firm</p><h1 className="mt-2 font-display text-4xl tracking-tight">My Workspace</h1><p className="mt-3 max-w-2xl text-muted">Manage clients, then process invoices for the selected client. The same converter is used for every workflow.</p></div>
    <div className="mt-6 rounded-2xl border-2 border-accent/40 bg-accent/5 p-5"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-accent" /><div><p className="text-lg font-bold">Your workspace is stored only in this browser/device</p><p className="mt-1 text-sm text-muted">Your client list is stored locally in this browser. Clearing browser/site data or changing browser/device may remove it. Peppol Suite does not use this workspace as a permanent client database.</p></div></div></div>
    <section className="mt-6 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex items-center gap-2"><Users className="size-5 text-accent" /><h2 className="font-display text-2xl">Clients</h2></div>
      <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Client name" className="rounded-md border border-border bg-surface px-3 py-2 text-sm" /><input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Contact email (optional)" className="rounded-md border border-border bg-surface px-3 py-2 text-sm" /><Button onClick={addClient} disabled={!name.trim()}><Plus className="size-4" />Add client</Button></div>
      <div className="mt-5 divide-y divide-border rounded-xl border border-border">{clients.length ? clients.map(c=><div key={c.id} className="flex items-center justify-between gap-3 p-4"><div><p className="font-medium">{c.name}</p><p className="text-xs text-muted">{c.email || "No contact email"}</p></div><span className="text-xs text-muted">Client</span></div>) : <p className="p-6 text-sm text-muted">No clients yet. Add a client before processing client-specific work.</p>}</div>
    </section>
    <section className="mt-4 rounded-2xl border border-border bg-surface p-5"><h2 className="font-display text-xl">How client assignment works</h2><p className="mt-2 text-sm text-muted">Upload an invoice from the converter or bulk workflow. Peppol Suite may suggest a matching client from information extracted from the PDF. You always confirm, edit, choose another existing client, add a client, or continue without a client.</p></section>
  </main>;
}
