import { AlertCircle, CheckCircle2, Circle } from "lucide-react";
import type { ReadinessSummary } from "@/lib/peppol/readiness";
import { cn } from "@/lib/utils";

const areaLabels: Record<string, string> = {
  identity: "Identity",
  parties: "Parties",
  payment: "Payment",
  amounts: "Amounts & tax",
  lines: "Invoice lines",
  validation: "Validation",
};

export function ReadinessCenter({ summary }: { summary: ReadinessSummary }) {
  return (
    <section aria-labelledby="readiness-title" className="mb-6 rounded-2xl border border-border bg-elevated p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Readiness Center</p>
          <h3 id="readiness-title" className="mt-1 font-display text-xl">Invoice readiness</h3>
          <p className="mt-1 text-sm text-muted">A guided view of the information and checks needed before conversion.</p>
        </div>
        <div className={cn("rounded-full px-3 py-1 text-sm font-bold", summary.ready ? "bg-accent text-accent-fg" : "bg-danger/10 text-danger")}>
          {summary.score}% ready
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-border" aria-label={`${summary.score}% ready`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={summary.score}>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${summary.score}%` }} />
      </div>

      <p className="mt-3 text-sm font-medium">{summary.completed} of {summary.total} readiness checks complete</p>
      <p className="mt-1 text-xs text-muted">Next: {summary.nextAction}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {summary.items.map((item) => (
          <div key={item.area} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex items-start gap-2">
              {item.complete ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" /> : item.area === "validation" ? <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted" />}
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-1 text-xs text-muted">{areaLabels[item.area]} · {item.complete ? "Complete" : "Needs attention"}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
