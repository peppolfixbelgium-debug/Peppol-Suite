import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, CheckCircle2, Clock3, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { listConversions, type ConversionRow } from "@/lib/peppol/conversions";
import { usePrefs } from "@/lib/peppol/prefs";
import { useAuth } from "@/lib/auth/local";

export const Route = createFileRoute("/review-queue")({ component: ReviewQueue });

type Filter = "all" | "needs-review" | "ready";

function ReviewQueue() {
  const lang = usePrefs((s) => s.lang);
  const { user, hydrated } = useAuth();
  const [rows, setRows] = useState<ConversionRow[]>([]);
  const [filter, setFilter] = useState<Filter>("needs-review");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientFilter, setClientFilter] = useState("");

  const copy = {
    en: { title: "Review queue", sub: "A repeat-use workspace for signed-in users: find conversions that need attention, clear the queue, and move back to processing.", all: "All", review: "Needs review", ready: "Ready", refresh: "Refresh", empty: "Nothing in this view.", signIn: "Sign in to use the review queue.", convert: "Convert an invoice", issue: "Needs attention", ok: "Ready", invoice: "Invoice", supplier: "Seller", customer: "Buyer", open: "Open conversion" },
    fr: { title: "File de contrôle", sub: "Un espace de travail réutilisable : trouvez les conversions à contrôler, videz la file et revenez au traitement.", all: "Toutes", review: "À contrôler", ready: "Prêtes", refresh: "Actualiser", empty: "Aucun élément dans cette vue.", signIn: "Connectez-vous pour utiliser la file de contrôle.", convert: "Convertir une facture", issue: "À contrôler", ok: "Prête", invoice: "Facture", supplier: "Vendeur", customer: "Acheteur", open: "Ouvrir la conversion" },
    nl: { title: "Controlewachtrij", sub: "Een werkruimte voor herhaald gebruik: vind conversies die aandacht nodig hebben, werk de wachtrij af en ga terug naar verwerking.", all: "Alle", review: "Te controleren", ready: "Klaar", refresh: "Vernieuwen", empty: "Niets in deze weergave.", signIn: "Meld u aan om de controlewachtrij te gebruiken.", convert: "Factuur omzetten", issue: "Aandacht nodig", ok: "Klaar", invoice: "Factuur", supplier: "Verkoper", customer: "Koper", open: "Conversie openen" }
  } as const;
  const c = copy[lang];

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await listConversions());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load queue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const client = new URLSearchParams(window.location.search).get("client")?.trim() ?? "";
    if (client) setClientFilter(client);
  }, []);

  useEffect(() => {
    if (hydrated && user) void refresh();
  }, [hydrated, user, refresh]);

  const visible = useMemo(
    () => rows.filter((row) => {
      const matchesClient = !clientFilter || row.customer === clientFilter;
      const matchesStatus = filter === "all" || (filter === "needs-review" ? row.status !== "ok" : row.status === "ok");
      return matchesClient && matchesStatus;
    }),
    [rows, filter, clientFilter]
  );
  const needsReview = rows.filter((row) => row.status !== "ok").length;
  const ready = rows.filter((row) => row.status === "ok").length;

  if (!hydrated) return <main className="mx-auto max-w-5xl px-4 py-12"><div className="h-64 animate-pulse rounded-2xl bg-surface" /></main>;
  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-3xl">{c.title}</h1><p className="mt-3 text-muted">{c.signIn}</p><Button asChild className="mt-6"><Link to="/login">{lang === "fr" ? "Connexion" : lang === "nl" ? "Aanmelden" : "Sign in"} <ArrowRight className="size-4" /></Link></Button></main>;

  return <main className="mx-auto max-w-5xl px-4 py-10">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">P0 · ACCOUNTANT WORKFLOW</p><h1 className="mt-2 font-display text-4xl tracking-tight">{c.title}</h1><p className="mt-2 max-w-2xl text-muted">{c.sub}</p></div>
      <Button type="button" variant="outline" onClick={() => void refresh()} disabled={loading}><RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} />{c.refresh}</Button>
    </div>
    {error ? <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm">{error}</div> : null}
    {clientFilter ? <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/20 bg-accent/5 p-3 text-sm"><span>Client context: <strong>{clientFilter}</strong></span><button type="button" className="text-accent underline" onClick={() => { setClientFilter(""); window.history.replaceState({}, "", window.location.pathname); }}>Clear client</button></div> : null}
    <section className="mt-7 grid gap-3 sm:grid-cols-3">
      <Metric label={c.all} value={rows.length} icon={<Clock3 className="size-4" />} active={filter === "all"} onClick={() => setFilter("all")} />
      <Metric label={c.review} value={needsReview} icon={<AlertCircle className="size-4" />} active={filter === "needs-review"} onClick={() => setFilter("needs-review")} />
      <Metric label={c.ready} value={ready} icon={<CheckCircle2 className="size-4" />} active={filter === "ready"} onClick={() => setFilter("ready")} />
    </section>
    <section className="mt-6 space-y-3">
      {visible.map((row) => <article key={row.id} className="rounded-2xl border border-border bg-elevated p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><p className="font-mono text-xs text-muted">{c.invoice}: {row.invoice_id}</p><h2 className="mt-1 truncate font-medium">{row.supplier || "—"} → {row.customer || "—"}</h2><p className="mt-2 text-sm text-muted">{new Date(row.created_at).toLocaleString(lang === "fr" ? "fr-BE" : lang === "nl" ? "nl-BE" : "en-BE")}</p></div><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${row.status === "ok" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{row.status === "ok" ? <CheckCircle2 className="size-3.5" /> : <AlertCircle className="size-3.5" />}{row.status === "ok" ? c.ok : c.issue}</span></div><div className="mt-4 flex flex-wrap items-center gap-3 text-sm"><span>{row.total} {row.currency}</span>{row.issue_count ? <span className="text-muted">{row.issue_count} {lang === "fr" ? "contrôle(s)" : lang === "nl" ? "controle(s)" : "check(s)"}</span> : null}<Link className="ml-auto inline-flex items-center gap-1 text-accent" to="/dashboard">{c.open}<ArrowRight className="size-4" /></Link></div></article>)}
      {!visible.length ? <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center"><p className="text-muted">{c.empty}</p><Button asChild className="mt-4"><Link to="/converter">{c.convert}<ArrowRight className="size-4" /></Link></Button></div> : null}
    </section>
  </main>;
}

function Metric({ label, value, icon, active, onClick }: { label: string; value: number; icon: React.ReactNode; active: boolean; onClick: () => void }) {
  return <button type="button" onClick={onClick} className={`rounded-2xl border p-4 text-left transition ${active ? "border-accent bg-accent/5" : "border-border bg-elevated hover:border-accent/40"}`}><div className="flex items-center gap-2 text-muted">{icon}<span className="text-xs font-semibold uppercase tracking-wide">{label}</span></div><p className="mt-2 font-display text-3xl">{value}</p></button>;
}
