import { useMemo, useState } from "react";
import { ArrowRight, ClipboardList, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { ConversionRow } from "@/lib/peppol/conversions";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";

const CLIENTS_KEY = "peppol-suite-phase2-clients";

type Props = { rows: ConversionRow[] };

function loadClients(storageKey: string | null): string[] {
  if (!storageKey) return [];
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).slice(0, 20)
      : [];
  } catch {
    return [];
  }
}

export function AccountantWorkflow({ rows }: Props) {
  const { user } = useAuth();
  const storageKey = user ? `${CLIENTS_KEY}:${user.id}` : null;
  const [clients, setClients] = useState<string[]>(() => loadClients(storageKey));
  const [client, setClient] = useState("All clients");

  const queue = useMemo(() => rows.filter((row) => row.status !== "ok"), [rows]);
  const visible = client === "All clients" ? queue : queue.filter((row) => row.customer === client || row.supplier === client);
  const knownClients = useMemo(
    () => Array.from(new Set([...clients, ...rows.flatMap((row) => [row.customer, row.supplier]).filter(Boolean)])).slice(0, 20),
    [clients, rows],
  );

  function rememberClient(value: string) {
    const normalized = value.trim();
    if (!normalized || normalized === "All clients") {
      setClient("All clients");
      return;
    }
    const next = Array.from(new Set([...clients, normalized])).filter(Boolean).slice(0, 20);
    setClients(next);
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
    setClient(normalized);
  }

  return <section className="mt-6 rounded-2xl border border-border bg-elevated p-5">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2"><Users className="size-5 text-accent" /><h2 className="font-display text-2xl">Accountant workflow</h2></div>
        <p className="mt-1 max-w-2xl text-sm text-muted">A lightweight repeat-use queue built on existing conversion history. Client labels stay in this browser and are scoped to this signed-in account; invoice documents are not uploaded by this panel.</p>
      </div>
      <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold">{visible.length} review {visible.length === 1 ? "item" : "items"}</span>
    </div>
    <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
      <label className="text-sm"><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">Client / company</span>
        <select value={client} onChange={(event) => rememberClient(event.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3">
          <option>All clients</option>
          {knownClients.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <Button asChild className="self-end"><Link to="/bulk">Open bulk processing <ArrowRight className="size-4" /></Link></Button>
    </div>
    <div className="mt-4 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium"><ClipboardList className="size-4 text-accent" />Review queue</div>
      {visible.length ? <div className="mt-3 space-y-2">{visible.slice(0, 8).map((row) => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated px-3 py-2"><div className="min-w-0"><p className="truncate text-sm font-medium">{row.invoice_id || "Untitled invoice"}</p><p className="truncate text-xs text-muted">{row.customer || row.supplier || "Unassigned client"} · {row.issue_count ?? 0} issue{row.issue_count === 1 ? "" : "s"}</p></div><Link className="text-xs font-semibold text-accent" to="/converter">Review</Link></div>)}</div> : <p className="mt-3 text-sm text-muted">No conversion issues in this client view. New conversions will appear here when they need review.</p>}
    </div>
  </section>;
}
