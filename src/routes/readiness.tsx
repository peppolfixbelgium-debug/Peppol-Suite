import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, FileCheck2, UploadCloud } from "lucide-react";
import { ReadinessCenter } from "@/components/readiness-center";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import { extractInvoice } from "@/lib/peppol/extract";
import { validateInvoice } from "@/lib/peppol/validate";
import { buildReadinessSummary } from "@/lib/peppol/readiness";

export const Route = createFileRoute("/readiness")({ component: ReadinessPage });

function ReadinessPage() {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const data = useMemo(() => extractInvoice(submitted), [submitted]);
  const validation = useMemo(() => validateInvoice(data), [data]);
  const summary = useMemo(() => buildReadinessSummary(data, validation), [data, validation]);

  function run() { setSubmitted(text.trim()); }
  function loadSample() { setText(SAMPLE_INVOICE_TEXT); setSubmitted(SAMPLE_INVOICE_TEXT); }

  return (
    <main className="readiness-page min-w-0">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:pb-16 sm:pt-14">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><a href="/" className="hover:text-fg">Home</a><span>›</span><span className="text-fg">Readiness Center</span></div>
          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Peppol Suite · Pre-flight check</p><h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Readiness Center</h1><p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">Check your invoice before conversion — see what is complete, what needs attention, and what to fix next.</p></div>
            <Button asChild variant="outline"><a href="/converter">Convert invoice <ArrowRight className="size-4" /></a></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
          <div className="rounded-3xl border border-border bg-elevated p-5 shadow-soft sm:p-7">
            <div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><UploadCloud className="size-5" /></div><div><h2 className="font-display text-2xl">Check your invoice</h2><p className="mt-1 text-sm text-muted">Paste invoice text to check whether the evidence needed for Peppol BIS 3.0 is present.</p></div></div>
            <div className="mt-6 grid grid-cols-2 rounded-lg border border-border bg-surface p-1 text-sm"><div className="rounded-md bg-elevated px-3 py-2 text-center font-medium text-accent">Paste text</div><div className="px-3 py-2 text-center text-muted">PDF conversion remains in Convert</div></div>
            <Textarea className="mt-4 min-h-56 rounded-2xl border-dashed bg-surface p-4" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste invoice text here…" aria-label="Invoice text" />
            <div className="mt-4 flex flex-col gap-3 sm:flex-row"><Button type="button" onClick={run} disabled={!text.trim()}>Check invoice readiness <ArrowRight className="size-4" /></Button><Button type="button" variant="outline" onClick={loadSample}>Load demo invoice</Button></div>
          </div>
          <aside className="rounded-3xl border border-border bg-elevated p-6 shadow-soft"><p className="text-sm font-semibold">We check</p><div className="mt-5 space-y-4">{["Identity (supplier & customer)", "Payment (IBAN, terms)", "Amounts & tax (VAT, totals)", "Invoice lines (items, codes)", "Peppol BIS 3.0 rules", "Clear next steps"].map((item) => <div key={item} className="flex items-start gap-3 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" /><span>{item}</span></div>)}</div><div className="mt-7 rounded-2xl bg-accent-soft p-4"><div className="flex items-center gap-2 text-sm font-semibold"><FileCheck2 className="size-4" />Pre-flight, before conversion</div><p className="mt-1 text-xs text-muted">Use the same evidence flow without changing your invoice or sending it to an Access Point.</p></div></aside>
        </div>
        {submitted ? <div className="mt-8"><ReadinessCenter summary={summary} /></div> : <section className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">Run a readiness check to see identity, parties, payment, amounts, invoice-line and validation status.</section>}
      </section>
    </main>
  );
}
