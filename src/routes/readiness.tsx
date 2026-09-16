import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, FileCheck2, Loader2, UploadCloud } from "lucide-react";
import { ReadinessCenter } from "@/components/readiness-center";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import { extractInvoice } from "@/lib/peppol/extract";
import { extractPdfText, type PdfProgress } from "@/lib/peppol/pdf";
import { validateInvoice } from "@/lib/peppol/validate";
import { buildReadinessSummary } from "@/lib/peppol/readiness";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/readiness")({ component: ReadinessPage });

type InputMode = "pdf" | "text";

function ReadinessPage() {
  const lang = usePrefs((s) => s.lang);
  const [mode, setMode] = useState<InputMode>("pdf");
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<PdfProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const data = useMemo(() => extractInvoice(submitted), [submitted]);
  const validation = useMemo(() => validateInvoice(data), [data]);
  const summary = useMemo(() => buildReadinessSummary(data, validation), [data, validation]);

  function runText() {
    const value = text.trim();
    if (!value) return;
    setError(null); setFileName(null); setSubmitted(value);
  }

  async function onPdf(file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError(t(lang, "readiness_pdf_error")); return;
    }
    setError(null); setFileName(file.name); setProgress({ stage: "loading", page: 0, total: 0 });
    const result = await extractPdfText(file, setProgress);
    setProgress(null);
    if (!result.success) { setSubmitted(""); setError(result.error?.userMessage ?? t(lang, "readiness_pdf_error")); return; }
    if (!result.fullText.trim()) { setSubmitted(""); setError(t(lang, "readiness_scan_error")); return; }
    setText(result.fullText); setSubmitted(result.fullText);
  }

  function loadSample() {
    setMode("text"); setText(SAMPLE_INVOICE_TEXT); setSubmitted(SAMPLE_INVOICE_TEXT); setFileName(null); setError(null);
  }

  return (
    <main className="readiness-page min-w-0">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:pb-16 sm:pt-14">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><a href="/" className="hover:text-fg">Home</a><span>›</span><span className="text-fg">{t(lang, "readiness_title")}</span></div>
          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Peppol Suite · {t(lang, "readiness_kicker")}</p><h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">{t(lang, "readiness_title")}</h1><p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{t(lang, "readiness_sub")}</p></div>
            <Button asChild variant="outline"><a href="/converter">{t(lang, "readiness_convert")} <ArrowRight className="size-4" /></a></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
          <div className="rounded-3xl border border-border bg-elevated p-5 shadow-soft sm:p-7">
            <div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><UploadCloud className="size-5" /></div><div><h2 className="font-display text-2xl">{t(lang, "readiness_check")}</h2><p className="mt-1 text-sm text-muted">{t(lang, "readiness_input_sub")}</p></div></div>
            <div className="mt-6 grid grid-cols-2 rounded-lg border border-border bg-surface p-1 text-sm"><button type="button" onClick={() => setMode("pdf")} className={`rounded-md px-3 py-2 text-center font-medium ${mode === "pdf" ? "bg-elevated text-accent" : "text-muted"}`}>{t(lang, "readiness_pdf")}</button><button type="button" onClick={() => setMode("text")} className={`rounded-md px-3 py-2 text-center font-medium ${mode === "text" ? "bg-elevated text-accent" : "text-muted"}`}>{t(lang, "readiness_text")}</button></div>
            {mode === "pdf" ? <>
              <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) void onPdf(file); }} className="mt-4 grid min-h-56 cursor-pointer place-items-center rounded-2xl border border-dashed border-border bg-surface p-6 text-center">
                <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void onPdf(file); e.currentTarget.value = ""; }} />
                {progress ? <Loader2 className="size-7 animate-spin text-accent" /> : <UploadCloud className="size-7 text-accent" />}
                <div><p className="mt-2 text-sm font-medium">{progress ? t(lang, "readiness_extracting") : t(lang, "readiness_drop_pdf")}</p><p className="mt-1 text-xs text-muted">{fileName ?? t(lang, "readiness_pdf_hint")}</p></div>
              </label>
              <div className="mt-4 flex flex-wrap gap-3"><Button type="button" onClick={() => inputRef.current?.click()} disabled={Boolean(progress)}>{t(lang, "readiness_choose_pdf")}</Button><Button type="button" variant="outline" onClick={loadSample} disabled={Boolean(progress)}>{t(lang, "readiness_demo")}</Button></div>
            </> : <>
              <Textarea className="mt-4 min-h-56 rounded-2xl border-dashed bg-surface p-4" value={text} onChange={(event) => setText(event.target.value)} placeholder={t(lang, "readiness_text_placeholder")} aria-label={t(lang, "readiness_text")} />
              <div className="mt-4 flex flex-col gap-3 sm:flex-row"><Button type="button" onClick={runText} disabled={!text.trim()}>{t(lang, "readiness_run")} <ArrowRight className="size-4" /></Button><Button type="button" variant="outline" onClick={loadSample}>{t(lang, "readiness_demo")}</Button></div>
            </>}
            {error ? <p role="alert" className="mt-4 text-sm text-danger">{error}</p> : null}
          </div>
          <aside className="rounded-3xl border border-border bg-elevated p-6 shadow-soft"><p className="text-sm font-semibold">{t(lang, "readiness_we_check")}</p><div className="mt-5 space-y-4">{[t(lang, "readiness_identity"), t(lang, "readiness_payment"), t(lang, "readiness_amounts"), t(lang, "readiness_lines"), t(lang, "readiness_rules"), t(lang, "readiness_steps")].map((item) => <div key={item} className="flex items-start gap-3 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" /><span>{item}</span></div>)}</div><div className="mt-7 rounded-2xl bg-accent-soft p-4"><div className="flex items-center gap-2 text-sm font-semibold"><FileCheck2 className="size-4" />{t(lang, "readiness_preflight")}</div><p className="mt-1 text-xs text-muted">{t(lang, "readiness_privacy")}</p></div></aside>
        </div>
        {submitted ? <div className="mt-8"><ReadinessCenter summary={summary} /></div> : <section className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">{t(lang, "readiness_empty")}</section>}
      </section>
    </main>
  );
}
