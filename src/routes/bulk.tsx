import { createFileRoute } from "@tanstack/react-router";
import JSZip from "jszip";
import { CheckCircle2, CircleAlert, Download, FileText, Loader2, ShieldCheck, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { extractInvoice } from "@/lib/peppol/extract";
import { t } from "@/lib/peppol/i18n";
import { extractPdfText } from "@/lib/peppol/pdf";
import { usePrefs } from "@/lib/peppol/prefs";
import { fetchQuota, type QuotaState } from "@/lib/peppol/quota";
import { saveBulkConversion } from "@/lib/peppol/conversions";
import { validateInvoice } from "@/lib/peppol/validate";
import { buildUblXml, suggestedFilename } from "@/lib/peppol/xml";
import { downloadBlob } from "@/lib/utils";
import { useAuth } from "@/lib/auth/local";

import { ClientPicker } from "@/components/client-picker";
import { getSelectedWorkspaceClientId, getWorkspaceClients, type WorkspaceClient } from "@/lib/peppol/client-workspace";

export const Route = createFileRoute("/bulk")({ component: BulkPage });
type Row = { name: string; status: string; xml?: string; invoice?: string; blockingCodes?: string[] };
const MAX_ZIP_BYTES = 50 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 100;
const MAX_EXTRACTED_BYTES = 100 * 1024 * 1024;

type BulkLang = "en" | "fr" | "nl";
type BulkCopy = { signIn: string; units: string; pdf: string; status: string; zipRejected: string; zipUnreadable: string; limitReached: string; notInvoice: string; blocking: (count: number, codes: string, suffix: string) => string; ready: string; report: string; reportSummary: string; readyCount: string; blockedCount: string; invalidCount: string; noInvoiceCount: string; blockingIssues: string };
const bulkCopy: Record<BulkLang, BulkCopy> = {
  en: { signIn: "Sign in to use bulk conversion.", units: "Bulk document units", pdf: "PDF", status: "Status", zipRejected: "FAIL — ZIP rejected (invalid, oversized, unsafe, or empty).", zipUnreadable: "FAIL — ZIP could not be opened or contains no usable PDF files.", limitReached: "Monthly bulk document limit reached.", notInvoice: "FAIL — NOT AN INVOICE: the PDF does not contain enough invoice evidence.", blocking: (count, codes, suffix) => `FAIL — ${count} BLOCKING ${count === 1 ? "CHECK" : "CHECKS"}${codes ? ` (${codes}${suffix})` : ""}`, ready: "PASS — READY", report: "Download report", reportSummary: "Bulk readiness summary", readyCount: "Ready", blockedCount: "Blocked", invalidCount: "Unreadable", noInvoiceCount: "Not invoices", blockingIssues: "Blocking issues" },
  fr: { signIn: "Connectez-vous pour utiliser la conversion par lot.", units: "Unités de documents par lot", pdf: "PDF", status: "Statut", zipRejected: "ÉCHEC — ZIP refusé (invalide, trop volumineux, dangereux ou vide).", zipUnreadable: "ÉCHEC — ZIP impossible à ouvrir ou sans fichier PDF utilisable.", limitReached: "Limite mensuelle de documents par lot atteinte.", notInvoice: "ÉCHEC — PAS UNE FACTURE : le PDF ne contient pas assez d’éléments de facture.", blocking: (count, codes, suffix) => `ÉCHEC — ${count} ${count === 1 ? "CONTRÔLE BLOQUANT" : "CONTRÔLES BLOQUANTS"}${codes ? ` (${codes}${suffix})` : ""}`, ready: "RÉUSSI — PRÊT", report: "Télécharger le rapport", reportSummary: "Résumé de préparation du lot", readyCount: "Prêtes", blockedCount: "Bloquées", invalidCount: "Illisibles", noInvoiceCount: "Pas des factures", blockingIssues: "Contrôles bloquants" },
  nl: { signIn: "Meld je aan om bulkconversie te gebruiken.", units: "Bulkeenheden voor documenten", pdf: "PDF", status: "Status", zipRejected: "MISLUKT — ZIP geweigerd (ongeldig, te groot, onveilig of leeg).", zipUnreadable: "MISLUKT — ZIP kan niet worden geopend of bevat geen bruikbare PDF-bestanden.", limitReached: "Maandelijkse limiet voor bulkdocumenten bereikt.", notInvoice: "MISLUKT — GEEN FACTUUR: de PDF bevat onvoldoende factuurgegevens.", blocking: (count, codes, suffix) => `MISLUKT — ${count} ${count === 1 ? "BLOKKERENDE CONTROLE" : "BLOKKERENDE CONTROLES"}${codes ? ` (${codes}${suffix})` : ""}`, ready: "GESLAAGD — KLAAR", report: "Rapport downloaden", reportSummary: "Overzicht bulkgereedheid", readyCount: "Klaar", blockedCount: "Geblokkeerd", invalidCount: "Onleesbaar", noInvoiceCount: "Geen factuur", blockingIssues: "Blokkerende controles" },
};

async function expandInputFiles(files: File[]): Promise<File[]> {
  const result: File[] = [];
  for (const file of files) {
    if (!/\.zip$/i.test(file.name)) { result.push(file); continue; }
    if (file.size > MAX_ZIP_BYTES) { result.push(new File([], file.name, { type: "application/zip" })); continue; }
    try {
      const archive = await JSZip.loadAsync(file);
      const allEntries = Object.values(archive.files);
      if (allEntries.length > MAX_ZIP_ENTRIES) { result.push(new File([], file.name, { type: "application/zip" })); continue; }
      let extractedBytes = 0;
      let rejectedUnsafe = false;
      for (const entry of allEntries) {
        if (entry.dir || !/\.pdf$/i.test(entry.name)) continue;
        const originalName = (entry as typeof entry & { unsafeOriginalName?: string }).unsafeOriginalName ?? entry.name;
        if (originalName.split(/[\\/]/).some((part) => part === "..")) { rejectedUnsafe = true; continue; }
        const declaredSize = Number((entry as typeof entry & { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0);
        if (declaredSize > 20 * 1024 * 1024 || extractedBytes + declaredSize > MAX_EXTRACTED_BYTES) { rejectedUnsafe = true; continue; }
        const blob = await entry.async("blob");
        if (blob.size > 20 * 1024 * 1024 || extractedBytes + blob.size > MAX_EXTRACTED_BYTES) { rejectedUnsafe = true; continue; }
        extractedBytes += blob.size;
        const name = entry.name.split(/[\\/]/).pop() || "invoice.pdf";
        result.push(new File([blob], name, { type: "application/pdf" }));
      }
      if (rejectedUnsafe && !result.some((item) => item.name === file.name)) result.push(new File([], file.name, { type: "application/zip" }));
      if (!allEntries.some((entry) => !entry.dir && /\.pdf$/i.test(entry.name))) result.push(new File([], file.name, { type: "application/zip" }));
    } catch { result.push(new File([], file.name, { type: "application/zip" })); }
  }
  return result;
}
function csvCell(value: string) { return `"${value.replaceAll('"', '""')}"`; }
function uniqueFilename(filename: string, used: Set<string>) { const dot = filename.lastIndexOf("."); const stem = dot > 0 ? filename.slice(0, dot) : filename; const ext = dot > 0 ? filename.slice(dot) : ""; let candidate = filename; let index = 2; while (used.has(candidate)) { candidate = `${stem}-${index}${ext}`; index += 1; } used.add(candidate); return candidate; }
function looksLikeInvoice(text: string): boolean { const invoiceId = /\b(?:invoice|factuur|facture)\s*(?:number|no\.?|#|n[°oº]|num[eé]ro)\s*[:#./-]?\s*[A-Z0-9][A-Z0-9/_-]{2,}\b/i.test(text) || /\bINV[-/]\d{2,4}[-/]?\d{2,}\b/i.test(text); const issueDate = /\b(?:invoice\s*date|factuurdatum|issue\s*date|date\s*(?:de\s*)?facture)\s*[:.]?\s*\d{1,2}[./-]\d{1,2}[./-]\d{4}\b/i.test(text); const supporting = [/\b(vat|btw|tva)\b/i.test(text), /\b(total|totaal|montant)\b/i.test(text), /\b(supplier|seller|leverancier|fournisseur|customer|buyer|klant|client|bill to)\b/i.test(text), /\b(iban|eur|€)\b/i.test(text)].filter(Boolean).length; return (invoiceId || issueDate) && supporting >= 2 && /\d/.test(text); }
function isReady(row: Row) { return Boolean(row.xml); }
function isUnreadable(row: Row) { return /PDF_READ|ZIP rejected|ZIP could not|ÉCHEC — ZIP|MISLUKT — ZIP|Could not read PDF/i.test(row.status); }
function isNotInvoice(row: Row) { return /NOT AN INVOICE|PAS UNE FACTURE|GEEN FACTUUR/i.test(row.status); }

function BulkPage() {
  const lang = usePrefs((s) => s.lang);
  const user = useAuth((s) => s.user);
  const copy = bulkCopy[lang];
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, file: "" });
  const [quota, setQuota] = useState<QuotaState>({ used: 0, limit: 0, remaining: 0 });
  const [selectedClient, setSelectedClient] = useState<WorkspaceClient | null>(() => {
    const id = getSelectedWorkspaceClientId(useAuth.getState().user?.id);
    return getWorkspaceClients(useAuth.getState().user?.id).find((client) => client.id === id) ?? null;
  });
  useEffect(() => { if (user) void fetchQuota().then(setQuota).catch(() => undefined); }, [user]);
  async function run(inputFiles: File[]) {
    if (!user) return;
    setBusy(true);
    // Refresh quota first: the initial state is 0/0, so processing before
    // the first fetch resolves would wrongly report the limit as reached.
    let freshQuota = quota;
    try { freshQuota = await fetchQuota(); setQuota(freshQuota); } catch { /* keep last known quota; server still enforces */ }
    const files = await expandInputFiles(inputFiles);
    setBatchProgress({ current: 0, total: files.length, file: "" });
    const next: Row[] = [];
    let bulkRemaining = freshQuota.bulkRemaining ?? 0;
    for (const [index, file] of files.entries()) {
      setBatchProgress({ current: index + 1, total: files.length, file: file.name });
      if (/\.zip$/i.test(file.name)) { next.push({ name: file.name, status: file.size === 0 ? copy.zipRejected : copy.zipUnreadable }); continue; }
      if (bulkRemaining <= 0) { next.push({ name: file.name, status: copy.limitReached }); continue; }
      const extracted = await extractPdfText(file);
      if (!extracted.success) { const code = extracted.error?.code ?? "PDF_READ"; next.push({ name: file.name, status: `${lang === "fr" ? "ÉCHEC" : lang === "nl" ? "MISLUKT" : "FAIL"} — ${code}: ${lang === "fr" ? "PDF illisible ou sans texte extractible." : lang === "nl" ? "Pdf onleesbaar of zonder uitleesbare tekst." : "Could not read PDF or no extractable text."}` }); continue; }
      if (!looksLikeInvoice(extracted.fullText)) { next.push({ name: file.name, status: copy.notInvoice }); continue; }
      const data = extractInvoice(extracted.fullText);
      const result = validateInvoice(data);
      if (!result.ok) { const blocking = result.issues.filter((issue) => issue.severity === "error"); const codes = blocking.slice(0, 4).map((issue) => issue.code); const suffix = blocking.length > 4 ? ", …" : ""; next.push({ name: file.name, status: copy.blocking(blocking.length, codes.join(", "), suffix), blockingCodes: codes }); continue; }
      const xml = buildUblXml(data);
      const invoice = suggestedFilename(data);
      try { await saveBulkConversion(user.id, { invoice_id: data.invoiceNumber.value || "untitled", supplier: data.supplierName.value, customer: data.customerName.value, total: data.payableAmount.value, currency: data.currency.value, status: "ok", issue_count: result.issues.length }); bulkRemaining -= 1; next.push({ name: file.name, status: copy.ready, xml, invoice }); }
      catch (e) { const message = e instanceof Error ? e.message : ""; next.push({ name: file.name, status: /limit|free plan/i.test(message) ? copy.limitReached : (lang === "fr" ? "ÉCHEC — enregistrement impossible, réessayez." : lang === "nl" ? "MISLUKT — opslaan mislukt, probeer opnieuw." : "FAIL — could not save, please retry.") }); break; }
    }
    setRows(next); setBatchProgress({ current: files.length, total: files.length, file: "" }); void fetchQuota().then(setQuota).catch(() => undefined); setBusy(false);
  }
  async function zipAll() { const zip = new JSZip(); const summary = ["file,status,xml"]; const used = new Set<string>(); for (const row of rows) { const output = row.xml && row.invoice ? uniqueFilename(row.invoice, used) : ""; if (row.xml && output) zip.file(output, row.xml); summary.push([row.name, row.status, output].map(csvCell).join(",")); } zip.file("summary.csv", summary.join("\\n")); downloadBlob("peppol-bulk.zip", await zip.generateAsync({ type: "blob" })); }
  function downloadReport() { const blocking = new Map<string, number>(); for (const row of rows) for (const code of row.blockingCodes ?? []) blocking.set(code, (blocking.get(code) ?? 0) + 1); const ready = rows.filter(isReady).length; const unreadable = rows.filter(isUnreadable).length; const notInvoice = rows.filter(isNotInvoice).length; const blocked = rows.length - ready - unreadable - notInvoice; const lines = [["metric", "count"], [copy.readyCount, String(ready)], [copy.blockedCount, String(blocked)], [copy.invalidCount, String(unreadable)], [copy.noInvoiceCount, String(notInvoice)], [], [copy.blockingIssues, "count"], ...[...blocking.entries()].sort((a, b) => b[1] - a[1]).map(([code, count]) => [code, String(count)]), [], ["file", "status"], ...rows.map((row) => [row.name, row.status])]; downloadBlob("peppol-bulk-readiness-report.csv", new Blob([lines.map((line) => line.map(csvCell).join(",")).join("\\n")], { type: "text/csv;charset=utf-8" })); }
  const readyCount = rows.filter(isReady).length;
  const unreadableCount = rows.filter(isUnreadable).length;
  const notInvoiceCount = rows.filter(isNotInvoice).length;
  const blockedCount = Math.max(0, rows.length - readyCount - unreadableCount - notInvoiceCount);
  return <main className="page-frame bulk-page">
    <section className="bulk-hero dashboard-hero">
      <div className="bulk-hero-copy">
        <p className="eyebrow">{lang === "fr" ? "Traitement par lots" : lang === "nl" ? "Batchverwerking" : "BATCH DOCUMENT WORKSPACE"}</p>
        <h1 className="page-title mt-3">{t(lang, "bulk_title")}</h1>
        <p className="page-subtitle">{t(lang, "bulk_sub")}</p>
        <div className="bulk-hero-assurances"><span><ShieldCheck className="size-4" />{lang === "fr" ? "Traitement dans le navigateur" : lang === "nl" ? "Verwerking in de browser" : "Browser-side processing"}</span><span><FileText className="size-4" />PDF + ZIP</span></div>
      </div>
      <div className="bulk-hero-flow" aria-label={lang === "fr" ? "Étapes du traitement par lots" : lang === "nl" ? "Stappen voor batchverwerking" : "Batch workflow steps"}>
        <div className="bulk-hero-step"><span>01</span><div><b>{lang === "fr" ? "Ajouter" : lang === "nl" ? "Toevoegen" : "Add files"}</b><small>PDF / ZIP</small></div></div>
        <div className="bulk-hero-step"><span>02</span><div><b>{lang === "fr" ? "Vérifier" : lang === "nl" ? "Controleren" : "Validate"}</b><small>{lang === "fr" ? "UBL / TVA" : lang === "nl" ? "UBL / btw" : "UBL / VAT"}</small></div></div>
        <div className="bulk-hero-step"><span>03</span><div><b>{lang === "fr" ? "Exporter" : lang === "nl" ? "Exporteren" : "Export"}</b><small>ZIP + CSV</small></div></div>
      </div>
    </section>
    {!user ? <section className="mt-4 rounded-2xl border border-border bg-elevated p-5"><p className="font-medium">{copy.signIn}</p><p className="mt-1 text-sm text-muted">{lang==="fr"?"Le traitement par lot nécessite un compte et une offre avec des unités en lot (Pro ou Business) — un compte gratuit seul ne suffit pas.":lang==="nl"?"Bulkverwerking vereist een account én een abonnement met bulkeenheden (Pro of Business) — een gratis account alleen volstaat niet.":"Bulk processing needs an account plus a plan with bulk units (Pro or Business) — a free account alone is not enough."}</p><div className="mt-4 flex flex-wrap gap-2"><Button asChild><a href="/login?returnTo=/bulk">{lang==="fr"?"Se connecter":lang==="nl"?"Aanmelden":"Sign in"}</a></Button><Button asChild variant="outline"><a href="/pricing">{t(lang,"nav_pricing")}</a></Button></div></section> : <>
      <section className="account-section bulk-setup mt-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="section-kicker">{lang === "fr" ? "Configuration" : lang === "nl" ? "Instellen" : "Workspace setup"}</p><h2 className="mt-1 font-display text-xl">{copy.units}</h2><p className="mt-1 text-sm text-muted">{lang === "fr" ? "Choisissez un client facultatif, puis ajoutez vos fichiers PDF ou un fichier ZIP." : lang === "nl" ? "Kies optioneel een klant en voeg daarna PDF-bestanden of een ZIP-bestand toe." : "Optionally select a client, then add PDFs or a ZIP file."}</p></div>
          <div className="bulk-quota-chip"><span>{copy.units}</span><strong>{(quota.bulkUsed ?? 0).toLocaleString()} <span>/</span> {(quota.bulkLimit ?? 0).toLocaleString()}</strong></div>
        </div>
        {quota.adminTestMode ? <div className="usage-mode-notice"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" /><span>{lang === "fr" ? "Mode test administrateur : allocation de test élevée. Les limites standard restent inchangées pour les utilisateurs ordinaires." : lang === "nl" ? "Beheerder-testmodus: verhoogde testquota. Standaardlimieten blijven ongewijzigd voor gewone gebruikers." : "Administrator test mode: elevated test allowance for QA. Standard plan limits remain unchanged for ordinary users."}</span></div> : null}
        <div className="mt-4"><ClientPicker value={selectedClient} onChange={setSelectedClient} /></div>
        <label className="bulk-dropzone mt-5 cursor-pointer" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const dropped = [...e.dataTransfer.files]; if (dropped.length && !busy) void run(dropped); }}><input type="file" accept="application/pdf,.zip,application/zip" multiple className="hidden" disabled={busy} onChange={e => { const files = [...(e.target.files ?? [])]; if (files.length && !busy) void run(files); e.currentTarget.value = ""; }} /><span className="bulk-drop-content">
  <span className="bulk-drop-icon"><Upload className="size-6" /></span>
  <span className="bulk-drop-title">{busy ? (lang === "fr" ? "Traitement en cours…" : lang === "nl" ? "Bezig met verwerken…" : "Processing batch…") : t(lang, "bulk_run")}</span>
  <span className="bulk-drop-hint">{lang === "fr" ? "Déposez les factures ici ou parcourez vos fichiers." : lang === "nl" ? "Sleep facturen hierheen of blader door bestanden." : "Drop your invoices here or browse files."}</span>
  <span className="bulk-drop-types">PDF · ZIP · {lang === "fr" ? "Traitement dans le navigateur" : lang === "nl" ? "Verwerking in de browser" : "Private, browser-side processing"}</span>
  <span className="bulk-drop-cta">{busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}{busy ? batchProgress.current + " / " + batchProgress.total : (lang === "fr" ? "Choisir des fichiers" : lang === "nl" ? "Bestanden kiezen" : "Choose files")}</span>
</span></label>
        {busy ? <div className="bulk-processing-panel" role="status" aria-live="polite"><div className="bulk-processing-copy"><span>{lang === "fr" ? "Progression du lot" : lang === "nl" ? "Batchvoortgang" : "Batch progress"}</span><strong>{batchProgress.current} / {batchProgress.total}</strong></div><div className="bulk-progress-track"><span style={{ width: String(batchProgress.total ? (batchProgress.current / batchProgress.total) * 100 : 0) + "%" }} /></div><p>{batchProgress.file}</p></div> : null}</section>{rows.length ? <section className="account-section bulk-report mt-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="section-kicker">{lang === "fr" ? "Résultats" : lang === "nl" ? "Resultaten" : "Results"}</p><h2 className="mt-1 font-display text-xl">{copy.reportSummary}</h2></div><span className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">{rows.length} {lang === "fr" ? "fichiers" : lang === "nl" ? "bestanden" : "files"}</span></div><div className="bulk-result-metrics mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{[[copy.readyCount, readyCount], [copy.blockedCount, blockedCount], [copy.invalidCount, unreadableCount], [copy.noInvoiceCount, notInvoiceCount]].map(([label, count]) => <div key={String(label)} className="bulk-result-metric"><div className="text-xs text-muted">{label}</div><div className="mt-1 text-2xl font-semibold">{count}</div></div>)}</div>{blockedCount > 0 ? <div className="mt-4"><div className="text-xs font-semibold uppercase tracking-wide text-muted">{copy.blockingIssues}</div><div className="mt-2 flex flex-wrap gap-2">{[...new Set(rows.flatMap((row) => row.blockingCodes ?? []))].map((code) => <span key={code} className="rounded-full border border-border px-2 py-1 text-xs">{code} · {rows.filter((row) => row.blockingCodes?.includes(code)).length}</span>)}</div></div> : null}</section> : null}{rows.length ? <section className="bulk-results mt-4">
  <div className="bulk-results-heading"><div><p className="section-kicker">{lang === "fr" ? "File d’attente" : lang === "nl" ? "Batchwachtrij" : "BATCH QUEUE"}</p><h3>{lang === "fr" ? "Documents traités" : lang === "nl" ? "Verwerkte documenten" : "Processed documents"}</h3></div><span className="bulk-results-count">{rows.length} {lang === "fr" ? "fichiers" : lang === "nl" ? "bestanden" : "files"}</span></div>
  <div className="bulk-file-list">{rows.map((r, i) => { const ready = isReady(r); const invalid = isUnreadable(r) || isNotInvoice(r); return <article key={r.name + "-" + i} className={"bulk-file-row " + (ready ? "is-ready" : invalid ? "is-invalid" : "is-blocked")}>
    <span className="bulk-file-icon">{ready ? <CheckCircle2 className="size-5" /> : invalid ? <CircleAlert className="size-5" /> : <FileText className="size-5" />}</span>
    <div className="bulk-file-main"><strong title={r.name}>{r.name}</strong><span>{ready ? (lang === "fr" ? "XML préparé · prêt à exporter" : lang === "nl" ? "XML voorbereid · klaar voor export" : "XML prepared · ready to export") : invalid ? (lang === "fr" ? "Document à vérifier" : lang === "nl" ? "Document controleren" : "Document needs review") : (lang === "fr" ? "Vérifications bloquantes" : lang === "nl" ? "Blokkerende controles" : "Blocking validation checks")}</span></div>
    <div className="bulk-file-status"><span className="bulk-status-light" />{r.status}</div><span className="bulk-file-output">{ready ? "UBL XML" : (lang === "fr" ? "À revoir" : lang === "nl" ? "Controleren" : "Review")}</span>
  </article>; })}</div>
</section> : null}<div className="mt-5 flex flex-wrap gap-2"><Button type="button" disabled={!rows.length} onClick={downloadReport}><Download className="size-4" />{copy.report}</Button><Button type="button" disabled={!rows.some(r => r.xml)} onClick={() => void zipAll()}><Download className="size-4" />{t(lang, "bulk_download")}</Button><Button type="button" variant="outline" onClick={() => { window.location.href = "/pricing"; }}>{t(lang, "upgrade")}</Button></div></>}</main>;
}
