import { AlertCircle, CheckCircle2, Circle } from "lucide-react";
import type { ReadinessSummary } from "@/lib/peppol/readiness";
import type { Lang } from "@/lib/peppol/i18n";
import { cn } from "@/lib/utils";

const copy: Record<Lang, {
  kicker: string;
  title: string;
  sub: string;
  ready: string;
  checks: (completed: number, total: number) => string;
  next: (action: string) => string;
  complete: string;
  scoreMeaning: string;
  attention: string;
  areas: Record<string, string>;
}> = {
  en: {
    kicker: "Readiness Center",
    title: "Invoice readiness",
    sub: "A guided view of the information and checks needed before conversion.",
    ready: "% ready",
    checks: (completed, total) => `${completed} of ${total} readiness checks complete`,
    next: (action) => `Next: ${action}`,
    complete: "Complete",
    scoreMeaning: "Score = share of readiness checks complete. A pre-flight guide, not a Peppol compliance guarantee.",
    attention: "Needs attention",
    areas: { identity: "Identity", parties: "Parties", payment: "Payment", amounts: "Amounts & tax", lines: "Invoice lines", validation: "Validation" },
  },
  fr: {
    kicker: "Centre de préparation",
    title: "Préparation de la facture",
    sub: "Une vue guidée des informations et contrôles nécessaires avant la conversion.",
    ready: "% prête",
    checks: (completed, total) => `${completed} contrôle(s) sur ${total} terminé(s)`,
    next: (action) => `Ensuite : ${action}`,
    complete: "Terminé",
    scoreMeaning: "Score = part des contrôles de préparation terminés. Un guide préalable, pas une garantie de conformité Peppol.",
    attention: "À vérifier",
    areas: { identity: "Identité", parties: "Parties", payment: "Paiement", amounts: "Montants et TVA", lines: "Lignes de facture", validation: "Validation" },
  },
  nl: {
    kicker: "Gereedheidscentrum",
    title: "Factuurgereedheid",
    sub: "Een begeleid overzicht van de informatie en controles die nodig zijn vóór conversie.",
    ready: "% klaar",
    checks: (completed, total) => `${completed} van ${total} gereedheidscontroles voltooid`,
    next: (action) => `Volgende: ${action}`,
    complete: "Voltooid",
    scoreMeaning: "Score = aandeel voltooide gereedheidscontroles. Een voorcontrole, geen garantie voor Peppol-conformiteit.",
    attention: "Aandacht nodig",
    areas: { identity: "Identiteit", parties: "Partijen", payment: "Betaling", amounts: "Bedragen en btw", lines: "Factuurregels", validation: "Validatie" },
  },
};

export function ReadinessCenter({ summary, lang = "en" }: { summary: ReadinessSummary; lang?: Lang }) {
  const labels = copy[lang];
  return (
    <section aria-labelledby="readiness-title" className="mb-6 rounded-2xl border border-border bg-elevated p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{labels.kicker}</p>
          <h3 id="readiness-title" className="mt-1 font-display text-xl">{labels.title}</h3>
          <p className="mt-1 text-sm text-muted">{labels.sub}</p>
        </div>
        <div className={cn("rounded-full px-3 py-1 text-sm font-bold", summary.ready ? "bg-accent text-accent-fg" : "bg-danger/10 text-danger")}>
          {summary.score}{labels.ready}
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-border" aria-label={`${summary.score}${labels.ready}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={summary.score}>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${summary.score}%` }} />
      </div>

      <p className="mt-3 text-sm font-medium">{labels.checks(summary.completed, summary.total)}</p>
      <p className="mt-1 text-xs text-muted">{labels.scoreMeaning}</p>
      <p className="mt-1 text-xs text-muted">{labels.next(summary.nextAction)}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {summary.items.map((item) => (
          <div key={item.area} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex items-start gap-2">
              {item.complete ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" /> : item.area === "validation" ? <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted" />}
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-1 text-xs text-muted">{labels.areas[item.area] ?? item.area} · {item.complete ? labels.complete : labels.attention}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
