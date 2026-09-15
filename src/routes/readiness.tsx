import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, FileCheck2 } from "lucide-react";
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

  function run() {
    setSubmitted(text.trim());
  }

  function loadSample() {
    setText(SAMPLE_INVOICE_TEXT);
    setSubmitted(SAMPLE_INVOICE_TEXT);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Peppol Suite</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight">Readiness Center</h1>
          <p className="mt-2 max-w-2xl text-muted">Check invoice completeness before conversion. Paste invoice text below, or load the demo invoice.</p>
        </div>
        <Button asChild variant="outline"><a href="/converter">Convert invoice <ArrowRight className="size-4" /></a></Button>
      </div>

      <section className="mt-7 rounded-2xl border border-border bg-elevated p-5">
        <div className="flex items-center gap-2"><FileCheck2 className="size-5 text-accent" /><h2 className="font-display text-xl">Invoice evidence</h2></div>
        <Textarea className="mt-4 min-h-56" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste invoice text here…" aria-label="Invoice text" />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" onClick={run} disabled={!text.trim()}>Check readiness</Button>
          <Button type="button" variant="outline" onClick={loadSample}>Load demo invoice</Button>
        </div>
      </section>

      {submitted ? <div className="mt-7"><ReadinessCenter summary={summary} /></div> : <section className="mt-7 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">Run a readiness check to see identity, parties, payment, amounts, invoice-line and validation status.</section>}
    </main>
  );
}
