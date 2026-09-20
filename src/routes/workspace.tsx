import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CheckCircle2, FileText, ListChecks } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { listConversions, type ConversionRow } from "@/lib/peppol/conversions";
import { useAuth } from "@/lib/auth/local";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/workspace")({ component: Workspace });

function Workspace() {
  const { user, hydrated } = useAuth();
  const lang = usePrefs((s) => s.lang);
  const [rows, setRows] = useState<ConversionRow[]>([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setRows([]);
    setSelectedClient("");
    setLoading(Boolean(user));
    if (!user) return;
    let active = true;
    void listConversions().then((next) => {
      if (!active) return;
      setRows(next);
      setSelectedClient(next[0]?.customer || "");
    }).catch(() => {
      if (active) setRows([]);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const clients = useMemo(() => Array.from(new Set(rows.map((row) => row.customer).filter(Boolean))).sort((a, b) => a.localeCompare(b)), [rows]);
  const queue = useMemo(() => rows.filter((row) => row.customer === selectedClient), [rows, selectedClient]);
  const ready = queue.filter((row) => row.status === "ok").length;
  const needsReview = queue.length - ready;

  if (!hydrated) return <main className="mx-auto max-w-6xl px-4 py-12"><div className="h-64 animate-pulse rounded-2xl bg-surface" /></main>;
  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-3xl">Sign in required</h1><Button asChild className="mt-6"><Link to="/login">Sign in</Link></Button></main>;

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-accent"><Building2 className="size-4" />ACCOUNTANT WORKSPACE</div>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Client review queue</h1>
        <p className="mt-2 max-w-2xl text-muted">A repeat-use workspace built on the signed-in conversion history. Select a client, review recent documents, then continue processing.</p>
      </div>
      <div className="flex gap-2"><Button asChild variant="outline"><Link to="/dashboard">Account</Link></Button><Button asChild><Link to="/bulk">Process bulk <ArrowRight className="size-4" /></Link></Button></div>
    </div>

    <section className="mt-8 grid gap-4 lg:grid-cols-[280px_1fr]">
      <aside className="rounded-2xl border border-border bg-elevated p-4">
        <div className="flex items-center gap-2"><ListChecks className="size-5 text-accent" /><h2 className="font-display text-xl">Clients</h2></div>
        {loading ? <p className="mt-4 text-sm text-muted">Loading history…</p> : clients.length ? <div className="mt-4 space-y-1">{clients.map((client) => <button key={client} type="button" onClick={() => setSelectedClient(client)} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${selectedClient === client ? "bg-accent text-accent-foreground" : "hover:bg-surface"}`}>{client}</button>)}</div> : <p className="mt-4 text-sm text-muted">No client history yet. Convert an invoice to populate this queue.</p>}
      </aside>

      <section className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">SELECTED CLIENT</p><h2 className="mt-1 font-display text-2xl">{selectedClient || "No client selected"}</h2></div>
          <div className="flex gap-2 text-xs"><span className="rounded-full border border-border px-3 py-1">{ready} ready</span><span className="rounded-full border border-border px-3 py-1">{needsReview} review</span></div>
        </div>
        {queue.length ? <div className="mt-5 overflow-auto rounded-xl border border-border"><table className="w-full min-w-[640px] text-sm"><thead className="bg-surface text-left text-muted"><tr><th className="px-3 py-2">Invoice</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Created</th></tr></thead><tbody>{queue.map((row) => <tr key={row.id} className="border-t border-border"><td className="px-3 py-2 font-mono text-xs">{row.invoice_id}</td><td className="px-3 py-2"><span className="inline-flex items-center gap-1">{row.status === "ok" ? <CheckCircle2 className="size-4 text-accent" /> : <FileText className="size-4" />}{row.status === "ok" ? "Ready" : `${row.issue_count ?? 0} issues`}</span></td><td className="px-3 py-2">{row.total} {row.currency}</td><td className="px-3 py-2 text-muted">{new Date(row.created_at).toLocaleDateString(lang === "nl" ? "nl-BE" : lang === "fr" ? "fr-BE" : "en-GB")}</td></tr>)}</tbody></table></div> : <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center"><p className="text-muted">No conversion records for this client yet.</p><Button asChild className="mt-4"><Link to="/converter">Convert first invoice <ArrowRight className="size-4" /></Link></Button></div>}
      </section>
    </section>
  </main>;
}
