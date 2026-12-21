import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Clock3, Filter, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { listConversions, type ConversionRow } from "@/lib/peppol/conversions";
import { usePrefs } from "@/lib/peppol/prefs";
import { useAuth } from "@/lib/auth/local";

export const Route = createFileRoute("/review-queue")({ component: ReviewQueue });

const copy = {
  en: { signIn:"Sign in", signInBody:"Sign in to use the review queue.", kicker:"ACCOUNTANT WORKFLOW", title:"Review queue", sub:"A repeat-use workspace for reviewing saved conversions by client.", all:"All clients", client:"Client", ready:"Ready", issues:"Needs review", empty:"No saved conversions for this client yet.", open:"Open converter", bulk:"Open bulk", select:"Select client", refresh:"Refresh", status:"Status", invoice:"Invoice", supplier:"Supplier", customer:"Customer", total:"Total" },
  fr: { signIn:"Se connecter", signInBody:"Connectez-vous pour utiliser la file de revue.", kicker:"WORKFLOW COMPTABLE", title:"File de revue", sub:"Un espace de travail réutilisable pour revoir les conversions enregistrées par client.", all:"Tous les clients", client:"Client", ready:"Prêt", issues:"À revoir", empty:"Aucune conversion enregistrée pour ce client.", open:"Ouvrir le convertisseur", bulk:"Ouvrir le traitement groupé", select:"Sélectionner un client", refresh:"Actualiser", status:"Statut", invoice:"Facture", supplier:"Fournisseur", customer:"Client", total:"Total" },
  nl: { signIn:"Aanmelden", signInBody:"Meld u aan om de controlewachtrij te gebruiken.", kicker:"ACCOUNTANTWORKFLOW", title:"Controlewachtrij", sub:"Een herbruikbare werkruimte om opgeslagen conversies per klant te controleren.", all:"Alle klanten", client:"Klant", ready:"Klaar", issues:"Controle nodig", empty:"Nog geen opgeslagen conversies voor deze klant.", open:"Converter openen", bulk:"Bulk openen", select:"Klant selecteren", refresh:"Vernieuwen", status:"Status", invoice:"Factuur", supplier:"Leverancier", customer:"Klant", total:"Totaal" },
} as const;

function ReviewQueue() {
  const lang = usePrefs((s) => s.lang);
  const tx = copy[lang];
  const { user, hydrated } = useAuth();
  const [rows, setRows] = useState<ConversionRow[]>([]);
  const [selectedClient, setSelectedClient] = useState("all");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    if (!user) return;
    setLoading(true);
    try { setRows(await listConversions()); } finally { setLoading(false); }
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { if (hydrated && user) void refresh(); }, [hydrated, user]);

  const clients = useMemo(() => Array.from(new Set(rows.map((r) => r.customer).filter(Boolean))).sort((a,b)=>a.localeCompare(b)), [rows]);
  const filtered = useMemo(() => selectedClient === "all" ? rows : rows.filter((r) => r.customer === selectedClient), [rows, selectedClient]);
  const ready = filtered.filter((r) => r.status === "ok").length;
  const needsReview = filtered.length - ready;

  if (!hydrated) return <main className="mx-auto max-w-6xl px-4 py-12"><div className="h-64 animate-pulse rounded-2xl bg-surface" /></main>;
  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-3xl">{tx.title}</h1><p className="mt-2 text-muted">{tx.signInBody}</p><Button asChild className="mt-6"><Link to="/login">{tx.signIn}</Link></Button></main>;

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{tx.kicker}</p><h1 className="mt-2 font-display text-4xl tracking-tight">{tx.title}</h1><p className="mt-2 max-w-2xl text-muted">{tx.sub}</p></div>
      <div className="flex gap-2"><Button asChild variant="outline"><Link to="/bulk">{tx.bulk}</Link></Button><Button type="button" variant="outline" onClick={() => void refresh()} disabled={loading}><RotateCcw className={loading ? "size-4 animate-spin" : "size-4"} />{tx.refresh}</Button></div>
    </div>

    <section className="mt-7 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Filter className="size-4 text-accent" /><h2 className="font-display text-xl">{tx.select}</h2></div><span className="text-sm text-muted">{filtered.length} · {ready} {tx.ready} · {needsReview} {tx.issues}</span></div>
      <CustomSelect ariaLabel={tx.select} className="mt-4 w-full sm:max-w-md" value={selectedClient} onChange={setSelectedClient} options={[{ value: "all", label: tx.all }, ...clients.map((client) => ({ value: client, label: client }))]} />
      <p className="mt-3 text-xs text-muted">{tx.client}: {selectedClient === "all" ? tx.all : selectedClient}</p>
    </section>

    {!filtered.length ? <section className="mt-6 rounded-2xl border border-border bg-elevated p-8 text-center"><Clock3 className="mx-auto size-7 text-muted" /><p className="mt-3 text-muted">{tx.empty}</p><Button asChild className="mt-4"><Link to="/converter">{tx.open}<ArrowRight className="size-4" /></Link></Button></section> :
      <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-elevated">
        <div className="hidden overflow-auto md:block"><table className="w-full text-sm"><thead className="bg-surface text-left text-muted"><tr><th className="px-4 py-3">{tx.invoice}</th><th className="px-4 py-3">{tx.supplier}</th><th className="px-4 py-3">{tx.customer}</th><th className="px-4 py-3">{tx.total}</th><th className="px-4 py-3">{tx.status}</th></tr></thead><tbody>{filtered.map((r)=><tr key={r.id} className="border-t border-border"><td className="px-4 py-3 font-mono text-xs">{r.invoice_id}</td><td className="px-4 py-3">{r.supplier}</td><td className="px-4 py-3">{r.customer}</td><td className="px-4 py-3">{r.total} {r.currency}</td><td className="px-4 py-3">{r.status === "ok" ? <span className="inline-flex items-center gap-1 text-accent"><CheckCircle2 className="size-4"/>{tx.ready}</span> : <span className="text-danger">{tx.issues}</span>}</td></tr>)}</tbody></table></div>
        <div className="grid gap-3 p-3 md:hidden">{filtered.map((r)=><article key={r.id} className="rounded-xl border border-border bg-surface p-4"><div className="flex items-start justify-between gap-3"><p className="font-mono text-xs">{r.invoice_id}</p>{r.status === "ok" ? <CheckCircle2 className="size-4 text-accent"/> : <Clock3 className="size-4 text-danger"/>}</div><p className="mt-2 text-sm">{r.supplier} → {r.customer}</p><p className="mt-1 text-sm text-muted">{r.total} {r.currency}</p><p className="mt-3 text-xs">{r.status === "ok" ? tx.ready : tx.issues}</p></article>)}</div>
      </section>}
  </main>;
}
