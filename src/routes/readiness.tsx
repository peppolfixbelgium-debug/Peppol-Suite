import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, FileCheck2, HelpCircle, Loader2, UploadCloud } from "lucide-react";
import { GuidedFix } from "@/components/guided-fix";
import { ReadinessCenter } from "@/components/readiness-center";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import { extractInvoice } from "@/lib/peppol/extract";
import { extractPdfText, type PdfProgress } from "@/lib/peppol/pdf";
import { validateInvoice } from "@/lib/peppol/validate";
import { buildReadinessSummary } from "@/lib/peppol/readiness";
import { pageText } from "@/lib/peppol/page-copy";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/readiness")({ component: ReadinessPage });
type InputMode = "pdf" | "text";

const onboardingCopy = {
  en: { title: "Your path to Peppol-ready", steps: ["Upload an invoice", "Review the extracted fields", "Fix checks and get ready"] },
  fr: { title: "Votre parcours vers Peppol", steps: ["Importez une facture", "Vérifiez les champs extraits", "Corrigez les contrôles et préparez-la"] },
  nl: { title: "Uw weg naar Peppol-klaar", steps: ["Upload een factuur", "Controleer de geëxtraheerde velden", "Los controles op en maak klaar"] },
} as const;

function OnboardingSteps({ lang, submitted, ready }: { lang: "en" | "fr" | "nl"; submitted: boolean; ready: boolean }) {
  const copy = onboardingCopy[lang];
  const active = ready ? 3 : submitted ? 2 : 1;
  return (
    <section aria-label={copy.title} className="mb-6 rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">{copy.title}</p><p className="text-xs text-muted">{active}/3</p>
      </div>
      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {copy.steps.map((step, index) => {
          const number = index + 1;
          const done = number < active || (number === 1 && submitted) || (number === 2 && ready);
          return <li key={step} className="flex items-start gap-2 text-sm"><span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-accent text-accent-fg" : number === active ? "border border-accent text-accent" : "border border-border text-muted"}`}>{done ? <CheckCircle2 className="size-4" /> : number}</span><span className={number === active ? "font-medium text-fg" : "text-muted"}>{step}</span></li>;
        })}
      </ol>
    </section>
  );
}

function ReadinessPage() {
  const lang = usePrefs((s) => s.lang);
  const [mode, setMode] = useState<InputMode>("pdf"); const [text, setText] = useState(""); const [submitted, setSubmitted] = useState("");
  const [fileName, setFileName] = useState<string | null>(null); const [progress, setProgress] = useState<PdfProgress | null>(null); const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const data = useMemo(() => extractInvoice(submitted), [submitted]); const validation = useMemo(() => validateInvoice(data), [data]); const summary = useMemo(() => buildReadinessSummary(data, validation), [data, validation]);
  const tx = (key: string) => pageText(lang, key);
  function runText() { const value = text.trim(); if (!value) return; setError(null); setFileName(null); setSubmitted(value); }
  async function onPdf(file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) { setError(tx("readiness_pdf_error")); return; }
    setError(null); setFileName(file.name); setProgress({ stage: "loading", page: 0, total: 0 });
    const result = await extractPdfText(file, setProgress); setProgress(null);
    if (!result.success) { setSubmitted(""); setError(result.error?.userMessage ?? tx("readiness_pdf_error")); return; }
    if (!result.fullText.trim()) { setSubmitted(""); setError(tx("readiness_scan_error")); return; }
    setText(result.fullText); setSubmitted(result.fullText);
  }
  function loadSample() { setMode("text"); setText(SAMPLE_INVOICE_TEXT); setSubmitted(SAMPLE_INVOICE_TEXT); setFileName(null); setError(null); }

  return <main className="readiness-page min-w-0">
    <section className="border-b border-border bg-surface"><div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:pb-16 sm:pt-14">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><a href="/" className="hover:text-fg">{lang === "fr" ? "Accueil" : lang === "nl" ? "Home" : "Home"}</a><span>›</span><span className="text-fg">{tx("readiness_title")}</span></div>
      <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Peppol Suite · {tx("readiness_kicker")}</p><h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">{tx("readiness_title")}</h1><p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{tx("readiness_sub")}</p></div><Button asChild variant="outline"><a href="/converter">{tx("readiness_convert")} <ArrowRight className="size-4" /></a></Button></div>
    </div></section>
    <section className="mx-auto max-w-6xl px-4 py-8 sm:py-10"><OnboardingSteps lang={lang} submitted={Boolean(submitted)} ready={Boolean(submitted) && validation.ok} /><section aria-label={tx("readiness_help_title")} className="mb-6 rounded-2xl border border-border bg-elevated p-4"><div className="flex items-start gap-3"><HelpCircle className="mt-0.5 size-4 shrink-0 text-accent" /><div><p className="text-sm font-semibold">{tx("readiness_help_title")}</p><p className="mt-1 text-sm text-muted">{tx("readiness_help_sub")}</p><ol className="mt-3 grid gap-2 text-sm sm:grid-cols-3"><li><span className="font-medium">1. {tx("readiness_help_upload")}</span></li><li><span className="font-medium">2. {tx("readiness_help_review")}</span></li><li><span className="font-medium">3. {tx("readiness_help_fix")}</span></li></ol></div></div></section><div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
      <div className="rounded-3xl border border-border bg-elevated p-5 shadow-soft sm:p-7"><div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><UploadCloud className="size-5" /></div><div><h2 className="font-display text-2xl">{tx("readiness_check")}</h2><p className="mt-1 text-sm text-muted">{tx("readiness_input_sub")}</p></div></div>
        <div className="mt-6 grid grid-cols-2 rounded-lg border border-border bg-surface p-1 text-sm"><button type="button" onClick={() => setMode("pdf")} className={`rounded-md px-3 py-2 text-center font-medium ${mode === "pdf" ? "bg-elevated text-accent" : "text-muted"}`}>{tx("readiness_pdf")}</button><button type="button" onClick={() => setMode("text")} className={`rounded-md px-3 py-2 text-center font-medium ${mode === "text" ? "bg-elevated text-accent" : "text-muted"}`}>{tx("readiness_text")}</button></div>
        {mode === "pdf" ? <><label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) void onPdf(file); }} className="mt-4 grid min-h-56 cursor-pointer place-items-center rounded-2xl border border-dashed border-border bg-surface p-6 text-center"><input ref={inputRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void onPdf(file); e.currentTarget.value = ""; }} />{progress ? <Loader2 className="size-7 animate-spin text-accent" /> : <UploadCloud className="size-7 text-accent" />}<div><p className="mt-2 text-sm font-medium">{progress ? tx("readiness_extracting") : tx("readiness_drop_pdf")}</p><p className="mt-1 text-xs text-muted">{fileName ?? tx("readiness_pdf_hint")}</p></div></label><div className="mt-4 flex flex-wrap gap-3"><Button type="button" onClick={() => inputRef.current?.click()} disabled={Boolean(progress)}>{tx("readiness_choose_pdf")}</Button><Button type="button" variant="outline" onClick={loadSample} disabled={Boolean(progress)}>{tx("readiness_demo")}</Button></div></> : <><Textarea className="mt-4 min-h-56 rounded-2xl border-dashed bg-surface p-4" value={text} onChange={(event) => setText(event.target.value)} placeholder={tx("readiness_text_placeholder")} aria-label={tx("readiness_text")} /><div className="mt-4 flex flex-col gap-3 sm:flex-row"><Button type="button" onClick={runText} disabled={!text.trim()}>{tx("readiness_run")} <ArrowRight className="size-4" /></Button><Button type="button" variant="outline" onClick={loadSample}>{tx("readiness_demo")}</Button></div></>}
        {error ? <p role="alert" className="mt-4 text-sm text-danger">{error}</p> : null}
      </div>
      <aside className="rounded-3xl border border-border bg-elevated p-6 shadow-soft"><p className="text-sm font-semibold">{tx("readiness_we_check")}</p><div className="mt-5 space-y-4">{["readiness_identity","readiness_payment","readiness_amounts","readiness_lines","readiness_rules","readiness_steps"].map((key) => <div key={key} className="flex items-start gap-3 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" /><span>{tx(key)}</span></div>)}</div><div className="mt-7 rounded-2xl bg-accent-soft p-4"><div className="flex items-center gap-2 text-sm font-semibold"><FileCheck2 className="size-4" />{tx("readiness_preflight")}</div><p className="mt-1 text-xs text-muted">{tx("readiness_privacy")}</p></div></aside>
    </div>{submitted ? <div className="mt-8 space-y-4"><ReadinessCenter summary={summary} lang={lang} /><GuidedFix result={validation} lang={lang} /></div> : <section className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">{tx("readiness_empty")}</section>}</section>
  </main>;
}
