import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Copy, Download, FileText, Loader2, Lock, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InvoiceForm } from "@/components/invoice-form";
import { IssuesList } from "@/components/issues-list";
import { Button } from "@/components/ui/button";
import { saveConversion } from "@/lib/peppol/conversions";
import { extractInvoice } from "@/lib/peppol/extract";
import { t } from "@/lib/peppol/i18n";
import { extractPdfText, renderPdfPage, type PdfProgress } from "@/lib/peppol/pdf";
import { consumeAnonymousQuota, fetchQuota, getAnonymousQuota, type QuotaState } from "@/lib/peppol/quota";
import { usePrefs } from "@/lib/peppol/prefs";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import { EMPTY_INVOICE, type InvoiceData } from "@/lib/peppol/types";
import { validateInvoice } from "@/lib/peppol/validate";
import { buildUblXml, suggestedFilename } from "@/lib/peppol/xml";
import { useAuth } from "@/lib/auth/local";
import { cn, downloadBlob } from "@/lib/utils";
import { ClientPicker, suggestedClient } from "@/components/client-picker";
import { getSelectedWorkspaceClientId, getWorkspaceClients, setSelectedWorkspaceClient, type WorkspaceClient } from "@/lib/peppol/client-workspace";
import { useAppMode } from "@/lib/peppol/app-mode";

type Search = { sample?: boolean; client?: string };
const READINESS_HANDOFF_KEY = "peppol-readiness-handoff";
export const Route = createFileRoute("/converter")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const raw = s.sample;
    const sample = raw === true || raw === "true" || raw === "1" || raw === 1 || (typeof raw === "string" && raw.replaceAll('"', "") === "1");
    const client = typeof s.client === "string" && s.client.trim() ? s.client : undefined;
    return { sample: sample || undefined, client };
  },
  component: ConverterPage,
});

function looksLikeInvoice(text: string): boolean {
  const normalized = text.toLowerCase();
  const markers = {
    invoice: /\b(invoice|factuur|facture)\b/.test(normalized),
    vat: /\b(vat|btw|tva)\b/.test(normalized),
    total: /\b(total|totaal|montant)\b/.test(normalized),
    party: /\b(supplier|seller|leverancier|fournisseur|customer|buyer|klant|client|bill to)\b/.test(normalized),
    currency: /\b(iban|eur|€)\b/.test(normalized),
    invoiceId: /\b(?:invoice|factuur|facture)\s*(?:number|no\.?|#|n[°oº]|num[eé]ro)\s*[:#./-]?\s*[A-Z0-9][A-Z0-9/_-]{2,}\b/i.test(text) || /\bINV[-/]\d{2,4}[-/]?\d{2,}\b/i.test(text),
    date: /\b(?:invoice\s*date|factuurdatum|issue\s*date|date\s*(?:de\s*)?facture)\s*[:.]?\s*\d{1,2}[./-]\d{1,2}[./-]\d{4}\b/i.test(text),
  };
  const strongIdentity = markers.invoiceId || markers.date;
  const supportingMarkers = [markers.vat, markers.total, markers.party, markers.currency].filter(Boolean).length;
  return strongIdentity && markers.invoice && supportingMarkers >= 2 && /\d/.test(normalized);
}

const clientCopy = {
  en: { title: "Client for this invoice", optional: "Optional. Choose a client before upload, or let the invoice suggest one after extraction.", manage: "Manage clients", selected: "Selected client", found: "Possible client found", foundQuestion: "We found {name}. Is this the client you want to process this invoice for?", confirm: "Confirm client", continue: "Continue without client" },
  fr: { title: "Client pour cette facture", optional: "Facultatif. Choisissez un client avant l’import ou laissez la facture en suggérer un après extraction.", manage: "Gérer les clients", selected: "Client sélectionné", found: "Client possible trouvé", foundQuestion: "Nous avons trouvé {name}. Est-ce le client pour lequel vous voulez traiter cette facture ?", confirm: "Confirmer le client", continue: "Continuer sans client" },
  nl: { title: "Klant voor deze factuur", optional: "Optioneel. Kies een klant vóór het uploaden of laat de factuur er na extractie één voorstellen.", manage: "Klanten beheren", selected: "Geselecteerde klant", found: "Mogelijke klant gevonden", foundQuestion: "We hebben {name} gevonden. Is dit de klant waarvoor u deze factuur wilt verwerken?", confirm: "Klant bevestigen", continue: "Doorgaan zonder klant" },
} as const;

// Presentation copy only — conversion, validation and quota logic are untouched.
const converterCopy = {
  en: {
    waiting: "Waiting for invoice",
    emptyTitle: "Start with your invoice PDF",
    emptyBody: "Upload a PDF or load the sample — the extracted fields will appear here for review. Nothing is counted until you prepare the XML.",
    upload: "Upload PDF",
    manual: "Enter fields manually",
    reviewStep: "Review",
    reviewFieldsStep: "Review fields",
    prepareStep: "Prepare XML",
    downloadStep: "Download",
    prepareDownloadStep: "Prepare & download",
    prepareButton: "Prepare XML · uses 1 unit",
    preparing: "Preparing XML…",
    prepared: "XML prepared",
    quotaBefore: (remaining: number | null, admin: boolean) =>
      `Reviewing is free. Preparing the XML uses 1 ${admin ? "test " : "document "}unit${remaining === null ? "" : ` (${remaining} remaining)`}; copying or downloading afterwards uses none.`,
    quotaAfter: "XML prepared — copying or downloading it will not use another unit.",
    passReady: "PASS — XML ready to download",
    passReview: "PASS — review, then prepare XML",
    fail: (count: number) => `FAIL — fix ${count} blocking check${count === 1 ? "" : "s"}`,
    readyBody: "Conversion recorded. You can now copy or download the XML — that uses no extra unit.",
    passBody: "All blocking Peppol checks pass. Review the flagged fields, then prepare the XML (uses 1 unit).",
    failBody: "This invoice cannot be prepared until the blocking checks below are fixed. No unit is used yet.",
    xmlLocked: "Your XML will appear here after you review the fields and prepare it. Preparing uses 1 unit; downloading does not.",
    prepareFirstDownload: "Prepare the XML first. The unit is used when the XML is prepared, not when it is downloaded.",
    prepareFirstCopy: "Prepare the XML first. Copying is available after the XML is prepared.",
  },
  fr: {
    waiting: "En attente de facture",
    emptyTitle: "Commencez par le PDF de votre facture",
    emptyBody: "Importez un PDF ou chargez l’exemple — les champs extraits apparaîtront ici pour vérification. Rien n’est compté avant la préparation du XML.",
    upload: "Importer un PDF",
    manual: "Saisir les champs manuellement",
    reviewStep: "Vérifier",
    reviewFieldsStep: "Vérifier les champs",
    prepareStep: "Préparer le XML",
    downloadStep: "Télécharger",
    prepareDownloadStep: "Préparer et télécharger",
    prepareButton: "Préparer le XML · utilise 1 unité",
    preparing: "Préparation du XML…",
    prepared: "XML préparé",
    quotaBefore: (remaining: number | null, admin: boolean) =>
      `La vérification est gratuite. Préparer le XML utilise 1 unité ${admin ? "de test " : "document "}${remaining === null ? "" : `(${remaining} restante${remaining === 1 ? "" : "s"}) `}; copier ou télécharger ensuite n’en utilise aucune.`,
    quotaAfter: "XML préparé — le copier ou le télécharger n’utilisera pas d’autre unité.",
    passReady: "RÉUSSI — XML prêt à télécharger",
    passReview: "RÉUSSI — vérifiez, puis préparez le XML",
    fail: (count: number) => `ÉCHEC — corrigez ${count} contrôle${count === 1 ? "" : "s"} bloquant${count === 1 ? "" : "s"}`,
    readyBody: "Conversion enregistrée. Vous pouvez maintenant copier ou télécharger le XML — sans unité supplémentaire.",
    passBody: "Tous les contrôles Peppol bloquants réussissent. Vérifiez les champs signalés, puis préparez le XML (utilise 1 unité).",
    failBody: "Cette facture ne peut pas être préparée tant que les contrôles bloquants ci-dessous ne sont pas corrigés. Aucune unité n’est encore utilisée.",
    xmlLocked: "Votre XML apparaîtra ici après vérification des champs et préparation. La préparation utilise 1 unité ; le téléchargement, non.",
    prepareFirstDownload: "Préparez d’abord le XML. L’unité est utilisée lors de la préparation, pas lors du téléchargement.",
    prepareFirstCopy: "Préparez d’abord le XML. La copie est disponible après la préparation.",
  },
  nl: {
    waiting: "Wachten op factuur",
    emptyTitle: "Begin met de pdf van uw factuur",
    emptyBody: "Upload een pdf of laad het voorbeeld — de geëxtraheerde velden verschijnen hier ter controle. Er wordt niets geteld voordat u de XML voorbereidt.",
    upload: "Pdf uploaden",
    manual: "Velden handmatig invoeren",
    reviewStep: "Controleren",
    reviewFieldsStep: "Velden controleren",
    prepareStep: "XML voorbereiden",
    downloadStep: "Downloaden",
    prepareDownloadStep: "Voorbereiden & downloaden",
    prepareButton: "XML voorbereiden · gebruikt 1 eenheid",
    preparing: "XML voorbereiden…",
    prepared: "XML voorbereid",
    quotaBefore: (remaining: number | null, admin: boolean) =>
      `Controleren is gratis. XML voorbereiden gebruikt 1 ${admin ? "test" : "document"}eenheid${remaining === null ? "" : ` (${remaining} resterend)`}; daarna kopiëren of downloaden gebruikt er geen.`,
    quotaAfter: "XML voorbereid — kopiëren of downloaden gebruikt geen extra eenheid.",
    passReady: "GESLAAGD — XML klaar om te downloaden",
    passReview: "GESLAAGD — controleer en bereid XML voor",
    fail: (count: number) => `MISLUKT — corrigeer ${count} blokkerende controle${count === 1 ? "" : "s"}`,
    readyBody: "Conversie vastgelegd. U kunt de XML nu kopiëren of downloaden — dat gebruikt geen extra eenheid.",
    passBody: "Alle blokkerende Peppol-controles slagen. Controleer de gemarkeerde velden en bereid daarna de XML voor (gebruikt 1 eenheid).",
    failBody: "Deze factuur kan niet worden voorbereid totdat de blokkerende controles hieronder zijn gecorrigeerd. Er is nog geen eenheid gebruikt.",
    xmlLocked: "Uw XML verschijnt hier nadat u de velden hebt gecontroleerd en voorbereid. Voorbereiden gebruikt 1 eenheid; downloaden niet.",
    prepareFirstDownload: "Bereid eerst de XML voor. De eenheid wordt gebruikt bij het voorbereiden, niet bij het downloaden.",
    prepareFirstCopy: "Bereid eerst de XML voor. Kopiëren kan nadat de XML is voorbereid.",
  },
} as const;

function ConverterPage() {
  const lang = usePrefs((s) => s.lang);
  const user = useAuth((s) => s.user);
  const { sample, client: clientId } = Route.useSearch();
  const { mode } = useAppMode();
  const clientText = clientCopy[lang];
  const copy = converterCopy[lang];
  const [data, setData] = useState<InvoiceData>(EMPTY_INVOICE);
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<PdfProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState<QuotaState>({ used: 0, limit: 3, remaining: 3 });
  const [quotaLoaded, setQuotaLoaded] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [tab, setTab] = useState<"pdf" | "fields" | "xml">("pdf");
  const [conversionReady, setConversionReady] = useState(false);
  const [converting, setConverting] = useState(false);
  const [clientSuggestion, setClientSuggestion] = useState<WorkspaceClient | null>(null);
  const [selectedClient, setSelectedClient] = useState<WorkspaceClient | null>(null);
  const [clientChoiceOpen, setClientChoiceOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [manualEntry, setManualEntry] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const copiedTimerRef = useRef<number | null>(null);

  // The field form is revealed only after extraction/sample, manual entry,
  // or a deep link to a field — not as a blank ~35-field form up front.
  const formRevealed = checked || manualEntry;

  useEffect(() => {
    if (!conversionReady) setCopied(false);
  }, [conversionReady]);

  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (!/^(invoice-field-|invoice-lines$)/.test(target)) return;
    setManualEntry(true);
    setTab("fields");
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById(target)?.focus({ preventScroll: true });
    }, 0);
  }, []);

  useEffect(() => {
    if (user) void fetchQuota().then((next) => { setQuota(next); setQuotaLoaded(true); }).catch(() => undefined);
    else { setQuota(getAnonymousQuota()); setQuotaLoaded(true); }
  }, [user]);

  useEffect(() => {
    if (!user || mode !== "accountant") return;
    const clients = getWorkspaceClients(user.id);
    const requestedId = clientId ?? getSelectedWorkspaceClientId(user.id);
    const client = clients.find((item) => item.id === requestedId) ?? null;
    setSelectedClient(client);
    if (client) setSelectedWorkspaceClient(user.id, client.id);
  }, [clientId, mode, user]);

  useEffect(() => {
    if (sample) return;
    const handoffText = sessionStorage.getItem(READINESS_HANDOFF_KEY);
    if (!handoffText?.trim()) return;
    sessionStorage.removeItem(READINESS_HANDOFF_KEY);
    setData(extractInvoice(handoffText));
    setFileName("readiness-invoice.pdf");
    setError(null);
    setConversionReady(false);
    setChecked(true);
    setTab("fields");
    window.setTimeout(() => {
      const target = window.location.hash.slice(1);
      if (target) document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById(target)?.focus({ preventScroll: true });
    }, 0);
  }, [sample]);

  const xml = useMemo(() => buildUblXml(data), [data]);
  const result = useMemo(() => validateInvoice(data), [data]);
  const blockingIssues = result.issues.filter((issue) => issue.severity === "error").length;
  const pdfStepState = fileName || manualEntry ? "complete" : "current";
  const fieldsStepState = conversionReady ? "complete" : formRevealed ? "current" : "upcoming";
  const xmlStepState = conversionReady ? "complete" : formRevealed && result.ok ? "current" : "upcoming";

  const loadSample = useCallback(() => {
    setData(extractInvoice(SAMPLE_INVOICE_TEXT));
    setFileName("sample-invoice.txt");
    setError(null);
    setConversionReady(false);
    setChecked(true);
    setManualEntry(false);
    setTab("fields");
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("sample");
    if (sample || q === "true" || q === "1") loadSample();
  }, [sample, loadSample]);

  async function onFile(file: File) {
    setError(null);
    setConversionReady(false);
    setProgress({ stage: "loading", page: 0, total: 0 });
    const extracted = await extractPdfText(file, setProgress);
    setProgress(null);

    if (!extracted.success) {
      setData(EMPTY_INVOICE);
      setFileName(null);
      setChecked(false);
      setManualEntry(false);
      setTab("pdf");
      setError(extracted.error?.userMessage ?? "Could not read PDF.");
      return;
    }

    if (!looksLikeInvoice(extracted.fullText)) {
      setData(EMPTY_INVOICE);
      setFileName(null);
      setChecked(false);
      setManualEntry(false);
      setTab("pdf");
      setError("This PDF does not contain enough invoice evidence. Upload an invoice with an invoice number or issue date plus VAT/tax and total details.");
      return;
    }

    const nextData = extractInvoice(extracted.fullText);
    const clients = mode === "accountant" ? getWorkspaceClients(user?.id) : [];
    const suggestion = suggestedClient(clients, nextData.customerName.value);
    setClientSuggestion(suggestion);
    setClientChoiceOpen(Boolean(suggestion));
    setData(nextData);
    setFileName(file.name);
    setChecked(true);
    setTab("fields");
    if (canvasRef.current) {
      try {
        await renderPdfPage(file, 1, canvasRef.current);
      } catch {
        // Preview failure must not block extraction or validation.
      }
    }
  }

  async function onConvert() {
    if (!result.ok || conversionReady || converting) return;
    setError(null);
    setConverting(true);
    try {
      if (!user) {
        if (quota.remaining <= 0) {
          setShowUpgrade(true);
          setError("Your anonymous trial quota is used up. Create a free account to continue.");
          return;
        }
        const next = consumeAnonymousQuota();
        setQuota(next);
        setConversionReady(true);
        setTab("xml");
        return;
      }

      await saveConversion(user.id, {
        invoice_id: data.invoiceNumber.value || "untitled",
        supplier: data.supplierName.value,
        customer: data.customerName.value,
        total: data.payableAmount.value,
        currency: data.currency.value,
        status: "ok",
        issue_count: result.issues.length,
      });
      setConversionReady(true);
      setTab("xml");
      void fetchQuota().then(setQuota).catch(() => undefined);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unable to convert invoice.";
      if (/limit reached/i.test(message)) setShowUpgrade(true);
      setError(message);
    } finally {
      setConverting(false);
    }
  }

  function onDownload() {
    if (!conversionReady) {
      setTab("fields");
      setError(copy.prepareFirstDownload);
      return;
    }
    downloadBlob(suggestedFilename(data), new Blob([xml], { type: "application/xml;charset=utf-8" }));
  }

  async function onCopy() {
    if (!conversionReady) {
      setTab("fields");
      setError(copy.prepareFirstCopy);
      return;
    }
    await navigator.clipboard.writeText(xml);
    setCopied(true);
    if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 converter-page">
      <div className="converter-intro page-intro">
        <div>
          <p className="eyebrow">{t(lang, "convert_title")}</p>
          <h1 className="page-title font-display text-3xl tracking-tight">{t(lang, "convert_title")}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">{t(lang, "convert_sub")}</p>
        </div>
        <p className="converter-quota-chip">{quota.adminTestMode
          ? (lang === "fr" ? `Mode test administrateur · ${quota.used.toLocaleString()} / ${quota.limit.toLocaleString()} unités de test` : lang === "nl" ? `Beheerder-testmodus · ${quota.used.toLocaleString()} / ${quota.limit.toLocaleString()} testeenheden` : `Admin test mode · ${quota.used.toLocaleString()} / ${quota.limit.toLocaleString()} test units`)
          : t(lang, "quota", { used: quota.used, limit: quota.limit })}</p>
      </div>

      <section className="workflow-progress" aria-label={t(lang, "convert_title")}>
        <div className="workflow-step" data-state={pdfStepState}><span className="workflow-step-badge">{pdfStepState === "complete" ? <CheckCircle2 className="size-4" /> : "01"}</span><span className="workflow-step-label">PDF</span></div>
        <div className="workflow-step" data-state={fieldsStepState}><span className="workflow-step-badge">{fieldsStepState === "complete" ? <CheckCircle2 className="size-4" /> : "02"}</span><span className="workflow-step-label">{copy.reviewFieldsStep}</span></div>
        <div className="workflow-step" data-state={xmlStepState}><span className="workflow-step-badge">{xmlStepState === "complete" ? <CheckCircle2 className="size-4" /> : "03"}</span><span className="workflow-step-label">{copy.prepareDownloadStep}</span></div>
      </section>

      {mode === "accountant" ? (
        <section className="mt-5 rounded-2xl border border-border bg-elevated p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">{clientText.title}</h2>
              <p className="mt-1 text-xs text-muted">{clientText.optional}</p>
            </div>
            <Link to="/workspace" className="text-xs font-medium text-accent hover:underline">{clientText.manage}</Link>
          </div>
          <div className="mt-3">
            <ClientPicker value={selectedClient} onChange={(client) => { setSelectedClient(client); if (user) setSelectedWorkspaceClient(user.id, client?.id ?? null); }} />
          </div>
        </section>
      ) : null}
      {mode === "accountant" && selectedClient ? <div className="mt-2 text-xs text-accent">{clientText.selected}: {selectedClient.name}</div> : null}

      <div className="mt-6 flex gap-1 rounded-lg border border-border bg-surface p-1 lg:hidden">
        {(["pdf", "fields", "xml"] as const).map((id) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={cn("h-11 flex-1 rounded-md text-sm", tab === id ? "bg-accent text-accent-fg" : "text-muted")}>
            {id === "pdf" ? "PDF" : id === "fields" ? t(lang, "fields") : t(lang, "xml_preview")}
          </button>
        ))}
      </div>

      {clientChoiceOpen && clientSuggestion ? <section className="mt-6 rounded-2xl border-2 border-accent/40 bg-accent/5 p-5" role="dialog" aria-label="Client confirmation"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{clientText.found}</p><h2 className="mt-1 font-display text-xl">{clientText.foundQuestion.replace("{name}", clientSuggestion.name)}</h2><div className="mt-4"><ClientPicker value={selectedClient} onChange={setSelectedClient} /></div><div className="mt-3 flex flex-wrap gap-2"><Button type="button" onClick={() => { setSelectedClient(clientSuggestion); if (user) setSelectedWorkspaceClient(user.id, clientSuggestion.id); setClientChoiceOpen(false); }}>{clientText.confirm}</Button><Button type="button" variant="outline" onClick={() => { setSelectedClient(null); if (user) setSelectedWorkspaceClient(user.id, null); setClientChoiceOpen(false); }}>{clientText.continue}</Button></div></section> : null}
<div className="converter-panels converter-workspace mt-5 grid gap-4 lg:grid-cols-3">
        <section className={cn("converter-panel converter-pdf-panel rounded-2xl border border-border bg-elevated p-4", tab !== "pdf" && "hidden lg:block")}>
          <div className="converter-panel-heading">
            <div><p className="converter-panel-kicker">01 / SOURCE DOCUMENT</p><h2>{t(lang, "drop_title")}</h2></div>
            <span className={cn("converter-state-pill", fileName ? "is-loaded" : "is-empty")}>{fileName ? "PDF loaded" : "Awaiting PDF"}</span>
          </div>
          <div className="pdf-viewer">
            <div className="pdf-viewer-toolbar">
              <span className="pdf-viewer-app-mark"><FileText className="size-3.5" /></span>
              <span className="pdf-viewer-filename" title={fileName ?? undefined}>{fileName ?? (lang === "fr" ? "Aucun document sélectionné" : lang === "nl" ? "Geen document geselecteerd" : "No document selected")}</span>
              <span className="pdf-viewer-page-chip">{fileName ? "PDF" : "—"}</span>
            </div>
            <div className={cn("pdf-paper-stage", fileName ? "has-document" : "is-empty")}>
              {!fileName ? <div className="pdf-empty-state"><span className="pdf-empty-icon"><FileText className="size-7" /></span><strong>{lang === "fr" ? "Votre facture apparaîtra ici" : lang === "nl" ? "Uw factuur verschijnt hier" : "Your invoice will appear here"}</strong><p>{t(lang, "drop_hint")}</p><span className="pdf-empty-privacy"><Lock className="size-3.5" />{lang === "fr" ? "Traité dans le navigateur" : lang === "nl" ? "Verwerkt in de browser" : "Processed in your browser"}</span></div> : null}
              <canvas ref={canvasRef} className="pdf-document-canvas" />
            </div>
          </div>
          <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void onFile(f); }} className="pdf-upload-target mt-3">
            <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="hidden" disabled={converting} onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); e.currentTarget.value = ""; }} />
            <Upload className="size-4" /><span>{t(lang, "drop_browse")}</span><small>PDF</small>
          </label>
          <div className="pdf-secondary-actions"><Button type="button" variant="ghost" size="sm" onClick={loadSample}><FileText className="size-4" />{t(lang, "sample")}</Button>{progress ? <span role="status" className="pdf-progress-copy"><Loader2 className="size-3.5 animate-spin" />{t(lang, "extracting", { page: progress.page, total: progress.total })}</span> : null}</div>
          {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
        </section>

        <section className={cn("converter-panel converter-fields-panel rounded-2xl border border-border bg-surface p-4", tab !== "fields" && "hidden lg:block")}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="converter-panel-kicker">02 / {copy.reviewStep.toUpperCase()}</p>
              <h2 className="mt-1 text-sm font-medium">{t(lang, "fields")}</h2>
            </div>
            {formRevealed ? (
              <span role="status" aria-live="polite" className={cn("rounded-full px-3 py-1 text-xs font-bold tracking-wide", result.ok ? "bg-accent text-accent-fg" : "bg-danger/10 text-danger")}>
                {result.ok ? (conversionReady ? copy.passReady : copy.passReview) : copy.fail(blockingIssues)}
              </span>
            ) : (
              <span role="status" className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted">{copy.waiting}</span>
            )}
          </div>
          {formRevealed ? (
            <>
              <p className="mb-4 text-xs text-muted">{result.ok ? (conversionReady ? copy.readyBody : copy.passBody) : copy.failBody}</p>
              <InvoiceForm data={data} onChange={(next) => { setData(next); setConversionReady(false); }} lang={lang} />
              <div className="mt-6"><h3 className="mb-2 text-sm font-medium">{t(lang, "issues")}</h3><IssuesList result={result} lang={lang} /></div>
            </>
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-elevated px-5 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-accent-soft text-accent"><Upload className="size-5" /></span>
              <h3 className="mt-4 font-display text-xl">{copy.emptyTitle}</h3>
              <p className="mt-2 max-w-sm text-sm text-muted">{copy.emptyBody}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button type="button" onClick={() => inputRef.current?.click()} disabled={converting}>
                  <Upload className="size-4" />{copy.upload}
                </Button>
                <Button type="button" variant="outline" onClick={loadSample}>
                  <FileText className="size-4" />{t(lang, "sample")}
                </Button>
              </div>
              <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => { setManualEntry(true); setTab("fields"); }}>
                {copy.manual}
              </Button>
            </div>
          )}
        </section>

        <section className={cn("converter-panel converter-xml-panel flex flex-col rounded-2xl border border-border bg-elevated p-4", tab !== "xml" && "hidden lg:block")}>
          <div className="sticky top-0 z-10 -mx-4 -mt-4 border-b border-border bg-elevated/95 px-4 pb-3 pt-4 backdrop-blur lg:static lg:mx-0 lg:mt-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="converter-panel-kicker">03 / {copy.prepareStep.toUpperCase()}</p>
                <h2 className="mt-1 text-sm font-medium">{t(lang, "xml_preview")}</h2>
                <p className="mt-1 text-xs text-muted" role="status">
                  {conversionReady ? copy.quotaAfter : copy.quotaBefore(quotaLoaded ? quota.remaining : null, Boolean(quota.adminTestMode))}
                </p>
              </div>
              <div data-mobile-xml-actions className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                <Button className="w-full sm:w-auto" type="button" size="sm" disabled={!result.ok || conversionReady || converting} onClick={() => void onConvert()}>{converting ? <Loader2 className="size-4 animate-spin" /> : conversionReady ? <CheckCircle2 className="size-4" /> : null}{converting ? copy.preparing : conversionReady ? copy.prepared : copy.prepareButton}</Button>
                <Button className="w-full sm:w-auto" type="button" variant="outline" size="sm" disabled={!conversionReady} onClick={() => void onCopy()} aria-live="polite"><Copy className="size-4" />{copied ? t(lang, "copied") : t(lang, "copy_xml")}</Button>
                <Button className="w-full sm:w-auto" type="button" variant={conversionReady ? "default" : "outline"} size="sm" disabled={!conversionReady} onClick={onDownload}><Download className="size-4" />{t(lang, "download_xml")}</Button>
              </div>
            </div>
          </div>
          <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted" aria-label={`${copy.reviewStep} → ${copy.prepareStep} → ${copy.downloadStep}`}>
            <li aria-current={!conversionReady ? "step" : undefined} className={cn(!conversionReady && "font-semibold text-accent")}>1. {copy.reviewStep}</li>
            <li aria-hidden="true">→</li>
            <li aria-current={formRevealed && result.ok && !conversionReady ? "step" : undefined} className={cn(formRevealed && result.ok && !conversionReady && "font-semibold text-accent")}>2. {copy.prepareStep}</li>
            <li aria-hidden="true">→</li>
            <li aria-current={conversionReady ? "step" : undefined} className={cn(conversionReady && "font-semibold text-accent")}>3. {copy.downloadStep}</li>
          </ol>
          <pre className={cn("mt-3 max-h-[70vh] flex-1 overflow-auto rounded-xl bg-bg p-3 font-mono text-[11px] leading-relaxed text-fg", !conversionReady && "opacity-40 select-none")} aria-label={conversionReady ? "Generated UBL XML" : "XML preview locked until prepared"}>{conversionReady ? xml : copy.xmlLocked}</pre>
        </section>
      </div>

      {showUpgrade ? <div className="fixed inset-0 z-50 grid place-items-center bg-fg/40 p-4"><div className="w-full max-w-md rounded-2xl border border-border bg-elevated p-6"><h3 className="font-display text-2xl">{t(lang, "quota_full")}</h3><p className="mt-2 text-sm text-muted">{t(lang, "convert_sub")}</p><div className="mt-5 flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => setShowUpgrade(false)}>{t(lang, "continue")}</Button><Button asChild><Link to="/pricing">{t(lang, "upgrade")}</Link></Button></div></div></div> : null}
    </main>
  );
}
