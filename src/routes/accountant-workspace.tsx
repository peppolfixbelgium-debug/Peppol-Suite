import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CheckCircle2, FileClock, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/accountant-workspace")({ component: AccountantWorkspace });

type Client = { id: string; name: string; vat: string; status: "ready" | "review" };
const CLIENTS: Client[] = [
  { id: "horizon", name: "Client Horizon BV", vat: "BE 9876.543.265", status: "review" },
  { id: "atelier", name: "Atelier Nord", vat: "BE 1234.567.894", status: "ready" },
];

function AccountantWorkspace() {
  const lang = usePrefs((s) => s.lang);
  const [clientId, setClientId] = useState(CLIENTS[0].id);
  const client = useMemo(() => CLIENTS.find((item) => item.id === clientId) ?? CLIENTS[0], [clientId]);
  const copy = {
    en: { kicker:"ACCOUNTANT WORKSPACE", title:"Process clients without losing the thread", sub:"A Phase 2 foundation for repeatable firm workflows. Client switching and the review queue are visible now; persistence and firm-level billing remain separate implementation steps.", client:"Client", queue:"Review queue", ready:"Ready to convert", review:"Needs review", open:"Open converter", bulk:"Open bulk converter", accountDashboard:"Account dashboard", note:"Preview foundation only — no new customer or firm data is persisted by this screen." },
    fr: { kicker:"ESPACE COMPTABLE", title:"Traitez vos clients sans perdre le fil", sub:"Une base Phase 2 pour les flux répétés en cabinet. Le changement de client et la file de revue sont visibles ; la persistance et la facturation cabinet restent des étapes distinctes.", client:"Client", queue:"File de revue", ready:"Prêt à convertir", review:"À vérifier", open:"Ouvrir le convertisseur", bulk:"Ouvrir la conversion par lot", accountDashboard:"Tableau de bord du compte", note:"Base Preview uniquement — cet écran n'enregistre aucune nouvelle donnée client ou cabinet." },
    nl: { kicker:"ACCOUNTANT-WERKRUIMTE", title:"Verwerk klanten zonder de draad kwijt te raken", sub:"Een Phase 2-basis voor herhaalbare workflows. Klantwissel en reviewwachtrij zijn zichtbaar; persistentie en kantoorfacturatie volgen als aparte stappen.", client:"Klant", queue:"Reviewwachtrij", ready:"Klaar voor conversie", review:"Nakijken", open:"Converter openen", bulk:"Bulkconverter openen", accountDashboard:"Accountdashboard", note:"Alleen Preview-basis — dit scherm slaat geen nieuwe klant- of kantoorgegevens op." },
  } as const;
  const c = copy[lang];
  const reviewCount = CLIENTS.filter((item) => item.status === "review").length;
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{c.kicker}</p><h1 className="mt-2 max-w-3xl font-display text-4xl tracking-tight">{c.title}</h1><p className="mt-3 max-w-3xl text-muted">{c.sub}</p></div>
      <Button asChild variant="outline"><Link to="/dashboard">{c.accountDashboard} <ArrowRight className="size-4" /></Link></Button>
    </div>
    <section className="mt-8 grid gap-4 md:grid-cols-[1.15fr_.85fr]">
      <div className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center gap-2"><Building2 className="size-5 text-accent" /><h2 className="font-display text-2xl">{c.client}</h2></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {CLIENTS.map((item) => <button key={item.id} type="button" onClick={() => setClientId(item.id)} aria-pressed={clientId === item.id} className={`rounded-xl border p-4 text-left transition ${clientId === item.id ? "border-accent bg-accent/5" : "border-border bg-surface"}`}>
            <div className="flex items-center justify-between gap-3"><span className="font-medium">{item.name}</span>{clientId === item.id ? <CheckCircle2 className="size-4 text-accent" /> : null}</div>
            <p className="mt-1 font-mono text-xs text-muted">{item.vat}</p>
          </button>)}
        </div>
        <div className="mt-5 rounded-xl border border-border bg-surface p-4" aria-live="polite"><p className="text-sm font-medium">{client.name}</p><p className="mt-1 text-sm text-muted">{client.status === "ready" ? c.ready : c.review}</p></div>
      </div>
      <div className="rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center gap-2"><FileClock className="size-5 text-accent" /><h2 className="font-display text-2xl">{c.queue}</h2></div>
        <div className="mt-4 flex items-end justify-between rounded-xl border border-border bg-surface p-4"><div><p className="text-3xl font-display">{reviewCount}</p><p className="text-sm text-muted">{c.review}</p></div><Users className="size-7 text-muted" /></div>
        <div className="mt-4 grid gap-2"><Button asChild><Link to="/converter">{c.open} <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/bulk">{c.bulk} <ArrowRight className="size-4" /></Link></Button></div>
      </div>
    </section>
    <p className="mt-5 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted">{c.note}</p>
  </main>;
}
