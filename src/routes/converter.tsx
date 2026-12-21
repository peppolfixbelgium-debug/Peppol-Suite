import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ChevronLeft, ChevronRight, Copy, Download, FileText, Loader2, Lock, ScanSearch, Upload, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InvoiceForm } from "@/components/invoice-form";
import { IssuesList } from "@/components/issues-list";
import { Button } from "@/components/ui/button";
import { saveConversion } from "@/lib/peppol/conversions";
import { extractInvoice } from "@/lib/peppol/extract";
import { t, type Lang } from "@/lib/peppol/i18n";
import { collectPdfSourceItems, extractPdfText, renderPdfPage, type PdfProgress } from "@/lib/peppol/pdf";
import { findFieldEvidence, textSourceItems, type SourceTextItem } from "@/lib/peppol/source-highlight";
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
import { useModalDialog } from "@/components/use-modal-dialog";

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
  en: { title: "Client for this invoice", optional: "Optional. Choose a client before upload, or let the invoice suggest one after extraction.", manage: "Manage clients", selected: "Selected client", found: "Possible client found", foundQuestion: "We found {name}. Is this the client you want to process this invoice for?", confirm: "Confirm client", continue: "Continue without client", dialogLabel: "Client confirmation" },
  fr: { title: "Client pour cette facture", optional: "Facultatif. Choisissez un client avant l’import ou laissez la facture en suggérer un après extraction.", manage: "Gérer les clients", selected: "Client sélectionné", found: "Client possible trouvé", foundQuestion: "Nous avons trouvé {name}. Est-ce le client pour lequel vous voulez traiter cette facture ?", confirm: "Confirmer le client", continue: "Continuer sans client", dialogLabel: "Confirmation du client" },
  nl: { title: "Klant voor deze factuur", optional: "Optioneel. Kies een klant vóór het uploaden of laat de factuur er na extractie één voorstellen.", manage: "Klanten beheren", selected: "Geselecteerde klant", found: "Mogelijke klant gevonden", foundQuestion: "We hebben {name} gevonden. Is dit de klant waarvoor u deze factuur wilt verwerken?", confirm: "Klant bevestigen", continue: "Doorgaan zonder klant", dialogLabel: "Klantbevestiging" },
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
    prepareButton: "Prepare XML · 1 unit",
    prepareSampleButton: "Prepare sample · free",
    quotaChipSample: "Sample invoice · free, no unit used",
    tabFields: "Fields",
    tabSource: "Source",
    sampleFile: "Built-in sample invoice",
    sampleTitle: "Sample invoice",
    sampleStamp: "SAMPLE",
    bisBadge: "Peppol BIS Billing 3.0 · checks passed",
    bisBadgeWarnings: (count: number) => `Peppol BIS Billing 3.0 · passed with ${count} warning${count === 1 ? "" : "s"}`,
    xmlLockedSample: "Your sample XML will appear here after you review the fields and prepare it. The sample is free and uses no unit; downloading is free too.",
    quotaSample: "This is the built-in sample invoice — preparing its XML is free and uses no document unit. Editing any field turns it into your own invoice, which uses 1 unit.",
    quotaSampleAfter: "Sample XML prepared — no document unit was used. Copy or download it freely.",
    preparing: "Preparing XML…",
    prepared: "XML prepared",
    quotaBefore: (remaining: number | null, admin: boolean) =>
      `Reviewing is free. Preparing the XML uses 1 ${admin ? "test " : "document "}unit${remaining === null ? "" : ` (${remaining} remaining)`}; copying or downloading afterwards uses none.`,
    quotaAfter: "XML prepared — copying or downloading it will not use another unit.",
    passReady: "PASS — XML ready to download",
    passReview: "PASS — review, then prepare XML",
    passWarnings: (count: number) => `PASS WITH ${count} WARNING${count === 1 ? "" : "S"} — review before preparing`,
    warnBody: "No blocking checks fail, but warnings remain (see Checks below). Preparing is allowed; fix warnings before sending to an access point.",
    fail: (count: number) => `FAIL — fix ${count} blocking check${count === 1 ? "" : "s"}`,
    readyBody: "Conversion recorded. You can now copy or download the XML — that uses no extra unit.",
    passBody: "All blocking Peppol checks pass. Review the flagged fields, then prepare the XML (uses 1 unit).",
    failBody: "This invoice cannot be prepared until the blocking checks below are fixed. No unit is used yet.",
    xmlLocked: "Your XML will appear here after you review the fields and prepare it. Preparing uses 1 unit; downloading does not.",
    prepareFirstDownload: "Prepare the XML first. The unit is used when the XML is prepared, not when it is downloaded.",
    prepareFirstCopy: "Prepare the XML first. Copying is available after the XML is prepared.",
    sourceDocument: "SOURCE DOCUMENT",
    pdfLoaded: "PDF loaded",
    awaitingPdf: "Awaiting PDF",
    xmlGeneratedLabel: "Generated UBL XML",
    xmlLockedLabel: "XML locked until prepared",
    notInvoice: "This PDF does not contain enough invoice evidence. Upload an invoice with an invoice number or issue date plus VAT/tax and total details.",
    anonQuotaUsed: "Your anonymous trial quota is used up. Create a free account to continue.",
    convertFailed: "Unable to convert invoice. Please try again.",
    pdfErrors: {
      NOT_PDF: "This file is not a PDF invoice. Choose a .pdf file.",
      EMPTY_FILE: "This PDF file is empty. Choose a real invoice PDF.",
      TOO_LARGE: "This PDF is {size} MB. The in-browser limit is 20 MB — split the file or export a smaller PDF.",
      TOO_MANY_PAGES: "This PDF has more than 50 pages. The in-browser limit is 50 pages — split the file so no invoice page is silently dropped.",
      NO_TEXT: "This PDF has no extractable text. Scanned invoices need OCR, which we do not run in your browser. Export a text-based PDF from your accounting tool.",
      PASSWORD: "This PDF is password-protected. Remove the password and try again.",
      CORRUPT: "We could not read this PDF. Try re-exporting it from the original tool.",
      UNKNOWN: "We could not read this PDF. Try re-exporting it from the original tool.",
    },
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
    prepareButton: "Préparer le XML · 1 unité",
    prepareSampleButton: "Préparer l’exemple · gratuit",
    quotaChipSample: "Facture d’exemple · gratuit, aucune unité",
    tabFields: "Champs",
    tabSource: "Source",
    sampleFile: "Facture d’exemple intégrée",
    sampleTitle: "Facture d’exemple",
    sampleStamp: "EXEMPLE",
    bisBadge: "Peppol BIS Billing 3.0 · contrôles réussis",
    bisBadgeWarnings: (count: number) => `Peppol BIS Billing 3.0 · réussi avec ${count} avertissement${count === 1 ? "" : "s"}`,
    xmlLockedSample: "Le XML de l’exemple apparaîtra ici après vérification des champs et préparation. L’exemple est gratuit et n’utilise aucune unité ; le téléchargement est gratuit aussi.",
    quotaSample: "Ceci est la facture d’exemple intégrée — préparer son XML est gratuit et n’utilise aucune unité. Modifier un champ en fait votre propre facture, qui utilise 1 unité.",
    quotaSampleAfter: "XML d’exemple préparé — aucune unité utilisée. Copiez-le ou téléchargez-le librement.",
    preparing: "Préparation du XML…",
    prepared: "XML préparé",
    quotaBefore: (remaining: number | null, admin: boolean) =>
      `La vérification est gratuite. Préparer le XML utilise 1 unité ${admin ? "de test " : "document "}${remaining === null ? "" : `(${remaining} restante${remaining === 1 ? "" : "s"}) `}; copier ou télécharger ensuite n’en utilise aucune.`,
    quotaAfter: "XML préparé — le copier ou le télécharger n’utilisera pas d’autre unité.",
    passReady: "RÉUSSI — XML prêt à télécharger",
    passReview: "RÉUSSI — vérifiez, puis préparez le XML",
    passWarnings: (count: number) => `RÉUSSI AVEC ${count} AVERTISSEMENT${count === 1 ? "" : "S"} — vérifiez avant de préparer`,
    warnBody: "Aucun contrôle bloquant n’échoue, mais des avertissements subsistent (voir Contrôles ci-dessous). La préparation est possible ; corrigez-les avant l’envoi à un point d’accès.",
    fail: (count: number) => `ÉCHEC — corrigez ${count} contrôle${count === 1 ? "" : "s"} bloquant${count === 1 ? "" : "s"}`,
    readyBody: "Conversion enregistrée. Vous pouvez maintenant copier ou télécharger le XML — sans unité supplémentaire.",
    passBody: "Tous les contrôles Peppol bloquants réussissent. Vérifiez les champs signalés, puis préparez le XML (utilise 1 unité).",
    failBody: "Cette facture ne peut pas être préparée tant que les contrôles bloquants ci-dessous ne sont pas corrigés. Aucune unité n’est encore utilisée.",
    xmlLocked: "Votre XML apparaîtra ici après vérification des champs et préparation. La préparation utilise 1 unité ; le téléchargement, non.",
    prepareFirstDownload: "Préparez d’abord le XML. L’unité est utilisée lors de la préparation, pas lors du téléchargement.",
    prepareFirstCopy: "Préparez d’abord le XML. La copie est disponible après la préparation.",
    sourceDocument: "DOCUMENT SOURCE",
    pdfLoaded: "PDF chargé",
    awaitingPdf: "En attente du PDF",
    xmlGeneratedLabel: "XML UBL généré",
    xmlLockedLabel: "XML verrouillé jusqu’à la préparation",
    notInvoice: "Ce PDF ne contient pas assez d’éléments de facture. Importez une facture avec un numéro ou une date d’émission, plus la TVA et les totaux.",
    anonQuotaUsed: "Votre quota d’essai anonyme est épuisé. Créez un compte gratuit pour continuer.",
    convertFailed: "Impossible de convertir la facture. Veuillez réessayer.",
    pdfErrors: {
      NOT_PDF: "Ce fichier n’est pas une facture PDF. Choisissez un fichier .pdf.",
      EMPTY_FILE: "Ce fichier PDF est vide. Choisissez une vraie facture PDF.",
      TOO_LARGE: "Ce PDF fait {size} Mo. La limite dans le navigateur est de 20 Mo — divisez le fichier ou exportez un PDF plus petit.",
      TOO_MANY_PAGES: "Ce PDF compte plus de 50 pages. La limite dans le navigateur est de 50 pages — divisez le fichier pour ne perdre aucune page silencieusement.",
      NO_TEXT: "Ce PDF ne contient aucun texte extractible. Les factures scannées nécessitent un OCR, que nous n’exécutons pas dans votre navigateur. Exportez un PDF texte depuis votre outil comptable.",
      PASSWORD: "Ce PDF est protégé par mot de passe. Retirez le mot de passe et réessayez.",
      CORRUPT: "Impossible de lire ce PDF. Essayez de le réexporter depuis l’outil d’origine.",
      UNKNOWN: "Impossible de lire ce PDF. Essayez de le réexporter depuis l’outil d’origine.",
    },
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
    prepareButton: "XML voorbereiden · 1 eenheid",
    prepareSampleButton: "Voorbeeld voorbereiden · gratis",
    quotaChipSample: "Voorbeeldfactuur · gratis, geen eenheid",
    tabFields: "Velden",
    tabSource: "Bron",
    sampleFile: "Ingebouwde voorbeeldfactuur",
    sampleTitle: "Voorbeeldfactuur",
    sampleStamp: "VOORBEELD",
    bisBadge: "Peppol BIS Billing 3.0 · controles geslaagd",
    bisBadgeWarnings: (count: number) => `Peppol BIS Billing 3.0 · geslaagd met ${count} waarschuwing${count === 1 ? "" : "en"}`,
    xmlLockedSample: "Uw voorbeeld-XML verschijnt hier nadat u de velden hebt gecontroleerd en voorbereid. Het voorbeeld is gratis en gebruikt geen eenheid; downloaden is ook gratis.",
    quotaSample: "Dit is de ingebouwde voorbeeldfactuur — de XML voorbereiden is gratis en gebruikt geen eenheid. Een veld wijzigen maakt er uw eigen factuur van, die 1 eenheid gebruikt.",
    quotaSampleAfter: "Voorbeeld-XML voorbereid — er is geen eenheid gebruikt. Kopieer of download vrij.",
    preparing: "XML voorbereiden…",
    prepared: "XML voorbereid",
    quotaBefore: (remaining: number | null, admin: boolean) =>
      `Controleren is gratis. XML voorbereiden gebruikt 1 ${admin ? "test" : "document"}eenheid${remaining === null ? "" : ` (${remaining} resterend)`}; daarna kopiëren of downloaden gebruikt er geen.`,
    quotaAfter: "XML voorbereid — kopiëren of downloaden gebruikt geen extra eenheid.",
    passReady: "GESLAAGD — XML klaar om te downloaden",
    passReview: "GESLAAGD — controleer en bereid XML voor",
    passWarnings: (count: number) => `GESLAAGD MET ${count} WAARSCHUWING${count === 1 ? "" : "EN"} — controleer vóór voorbereiding`,
    warnBody: "Geen blokkerende controles falen, maar er blijven waarschuwingen (zie Controles hieronder). Voorbereiden kan; corrigeer ze vóór verzending naar een toegangspunt.",
    fail: (count: number) => `MISLUKT — corrigeer ${count} blokkerende controle${count === 1 ? "" : "s"}`,
    readyBody: "Conversie vastgelegd. U kunt de XML nu kopiëren of downloaden — dat gebruikt geen extra eenheid.",
    passBody: "Alle blokkerende Peppol-controles slagen. Controleer de gemarkeerde velden en bereid daarna de XML voor (gebruikt 1 eenheid).",
    failBody: "Deze factuur kan niet worden voorbereid totdat de blokkerende controles hieronder zijn gecorrigeerd. Er is nog geen eenheid gebruikt.",
    xmlLocked: "Uw XML verschijnt hier nadat u de velden hebt gecontroleerd en voorbereid. Voorbereiden gebruikt 1 eenheid; downloaden niet.",
    prepareFirstDownload: "Bereid eerst de XML voor. De eenheid wordt gebruikt bij het voorbereiden, niet bij het downloaden.",
    prepareFirstCopy: "Bereid eerst de XML voor. Kopiëren kan nadat de XML is voorbereid.",
    sourceDocument: "BRONDOCUMENT",
    pdfLoaded: "Pdf geladen",
    awaitingPdf: "Wachten op pdf",
    xmlGeneratedLabel: "Gegenereerde UBL-XML",
    xmlLockedLabel: "XML vergrendeld tot voorbereiding",
    notInvoice: "Deze pdf bevat onvoldoende factuurgegevens. Upload een factuur met een factuurnummer of factuurdatum plus btw- en totaalgegevens.",
    anonQuotaUsed: "Uw anonieme proefquota is op. Maak een gratis account om door te gaan.",
    convertFailed: "Factuur omzetten mislukt. Probeer het opnieuw.",
    pdfErrors: {
      NOT_PDF: "Dit bestand is geen pdf-factuur. Kies een .pdf-bestand.",
      EMPTY_FILE: "Dit pdf-bestand is leeg. Kies een echte pdf-factuur.",
      TOO_LARGE: "Deze pdf is {size} MB. De limiet in de browser is 20 MB — splits het bestand of exporteer een kleinere pdf.",
      TOO_MANY_PAGES: "Deze pdf heeft meer dan 50 pagina's. De limiet in de browser is 50 pagina's — splits het bestand zodat geen factuurpagina stilzwijgend wordt weggelaten.",
      NO_TEXT: "Deze pdf bevat geen uitleesbare tekst. Gescande facturen vereisen OCR, die we niet in uw browser uitvoeren. Exporteer een tekst-pdf uit uw boekhoudtool.",
      PASSWORD: "Deze pdf is met een wachtwoord beveiligd. Verwijder het wachtwoord en probeer opnieuw.",
      CORRUPT: "We konden deze pdf niet lezen. Exporteer hem opnieuw uit de oorspronkelijke tool.",
      UNKNOWN: "We konden deze pdf niet lezen. Exporteer hem opnieuw uit de oorspronkelijke tool.",
    },
  },
} as const;

// Field-to-source evidence copy. Presentation only — the search itself lives
// in source-highlight.ts and never feeds conversion, validation or quota.
const sourceCopy = {
  en: {
    hint: "Select a field to see where its value appears in the source document.",
    found: (page: number) => `Found on page ${page} — highlighted in the document view.`,
    foundText: "Found in the source text — highlighted below.",
    matches: (count: number) => `${count} matches in the document; showing the first — check it is the right one.`,
    partial: (page: number, matched: string) => `Partial match on page ${page} (“${matched}”) — the full value is not printed as-is.`,
    partialText: (matched: string) => `Partial match (“${matched}”) — the full value is not printed as-is.`,
    notFound: "Not found in the source text — it may have been edited, derived, or printed differently. Check it manually.",
    empty: "Empty — nothing to locate yet.",
    generic: "Code or default value — not pinpointed in the source.",
    noSource: "No source document — entered manually.",
    showInPdf: "Show in PDF",
    clear: "Clear source highlight",
    loadedPdf: "PDF loaded",
    loadedText: "Text loaded",
    textChip: "TEXT",
    prevPage: "Previous page",
    nextPage: "Next page",
  },
  fr: {
    hint: "Sélectionnez un champ pour voir où sa valeur apparaît dans le document source.",
    found: (page: number) => `Trouvé page ${page} — surligné dans le document.`,
    foundText: "Trouvé dans le texte source — surligné ci-dessous.",
    matches: (count: number) => `${count} occurrences dans le document ; la première est affichée — vérifiez que c’est la bonne.`,
    partial: (page: number, matched: string) => `Correspondance partielle page ${page} (« ${matched} ») — la valeur complète n’est pas imprimée telle quelle.`,
    partialText: (matched: string) => `Correspondance partielle (« ${matched} ») — la valeur complète n’est pas imprimée telle quelle.`,
    notFound: "Introuvable dans le texte source — valeur peut-être modifiée, déduite ou imprimée différemment. Vérifiez manuellement.",
    empty: "Vide — rien à localiser pour l’instant.",
    generic: "Code ou valeur par défaut — non localisé dans la source.",
    noSource: "Aucun document source — saisi manuellement.",
    showInPdf: "Voir dans le PDF",
    clear: "Effacer la surbrillance source",
    loadedPdf: "PDF chargé",
    loadedText: "Texte chargé",
    textChip: "TEXTE",
    prevPage: "Page précédente",
    nextPage: "Page suivante",
  },
  nl: {
    hint: "Selecteer een veld om te zien waar de waarde in het brondocument staat.",
    found: (page: number) => `Gevonden op pagina ${page} — gemarkeerd in het document.`,
    foundText: "Gevonden in de brontekst — hieronder gemarkeerd.",
    matches: (count: number) => `${count} treffers in het document; de eerste wordt getoond — controleer of het de juiste is.`,
    partial: (page: number, matched: string) => `Gedeeltelijke treffer op pagina ${page} (“${matched}”) — de volledige waarde staat er niet letterlijk.`,
    partialText: (matched: string) => `Gedeeltelijke treffer (“${matched}”) — de volledige waarde staat er niet letterlijk.`,
    notFound: "Niet gevonden in de brontekst — mogelijk bewerkt, afgeleid of anders afgedrukt. Controleer handmatig.",
    empty: "Leeg — nog niets te lokaliseren.",
    generic: "Code of standaardwaarde — niet aangewezen in de bron.",
    noSource: "Geen brondocument — handmatig ingevoerd.",
    showInPdf: "Toon in pdf",
    clear: "Bronmarkering wissen",
    loadedPdf: "Pdf geladen",
    loadedText: "Tekst geladen",
    textChip: "TEKST",
    prevPage: "Vorige pagina",
    nextPage: "Volgende pagina",
  },
} as const;


const SAMPLE_DATA = extractInvoice(SAMPLE_INVOICE_TEXT);

/** Structured rendering of the built-in sample — it is not a PDF, so the
 *  source panel shows a readable invoice paper instead of a text dump. */
function SampleInvoicePaper({ lang, activeValue, stamp }: { lang: Lang; activeValue: string; stamp: string }) {
  const d = SAMPLE_DATA;
  const locale = lang === "fr" ? "fr-BE" : lang === "nl" ? "nl-BE" : "en-GB";
  const money = (v: string) => {
    const n = Number(v.replace(",", "."));
    return Number.isFinite(n) ? new Intl.NumberFormat(locale, { style: "currency", currency: d.currency.value || "EUR" }).format(n) : v;
  };
  const hl = (text: string) => {
    const needle = activeValue.trim();
    if (!needle || needle.length < 3) return text;
    const idx = text.toLowerCase().indexOf(needle.toLowerCase());
    if (idx < 0) return text;
    return <>{text.slice(0, idx)}<mark className="sample-paper-mark" data-source-match>{text.slice(idx, idx + needle.length)}</mark>{text.slice(idx + needle.length)}</>;
  };
  return (
    <article className="sample-paper" data-sample-paper aria-label={stamp}>
      <span className="sample-paper-stamp" aria-hidden="true">{stamp}</span>
      <header className="sample-paper-head">
        <div>
          <p className="sample-paper-supplier">{hl(d.supplierName.value)}</p>
          <p>{hl(d.supplierStreet.value)}</p>
          <p>{hl(`${d.supplierPostal.value} ${d.supplierCity.value}`)}</p>
          <p>{hl(d.supplierVat.value)}</p>
        </div>
        <div className="sample-paper-meta">
          <p className="sample-paper-number">{hl(d.invoiceNumber.value)}</p>
          <p>{hl(d.issueDate.value)}</p>
          {d.dueDate.value ? <p>{hl(d.dueDate.value)}</p> : null}
        </div>
      </header>
      <section className="sample-paper-buyer">
        <p className="sample-paper-label">{t(lang, "customer")}</p>
        <p className="sample-paper-buyer-name">{hl(d.customerName.value)}</p>
        <p>{hl(d.customerStreet.value)}</p>
        <p>{hl(`${d.customerPostal.value} ${d.customerCity.value}`)}</p>
        <p>{hl(d.customerVat.value)}</p>
      </section>
      <div className="sample-paper-lines">
        {d.lines.map((line, i) => (
          <div className="sample-paper-line" key={i}>
            <div className="min-w-0">
              <p className="sample-paper-desc">{hl(line.description)}</p>
              <p className="sample-paper-line-meta">{line.quantity} × {money(line.unitPrice)} · {t(lang, "f_rate")} {line.vatRate}%</p>
            </div>
            <p className="sample-paper-line-total">{money(line.lineTotal)}</p>
          </div>
        ))}
      </div>
      <dl className="sample-paper-totals">
        <div><dt>{t(lang, "f_net")}</dt><dd>{money(d.netAmount.value)}</dd></div>
        <div><dt>{t(lang, "f_vatamt")}</dt><dd>{money(d.vatAmount.value)}</dd></div>
        <div className="sample-paper-due"><dt>{t(lang, "f_payable")}</dt><dd>{money(d.payableAmount.value)}</dd></div>
      </dl>
      {d.paymentAccount.value ? <p className="sample-paper-iban">{hl(d.paymentAccount.value)}</p> : null}
    </article>
  );
}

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
  // Unedited built-in sample: preparing its XML must not consume quota.
  // Any field edit, upload or manual entry clears this flag.
  const [isSample, setIsSample] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Field-to-source evidence: document text items (with pdf.js geometry for
  // real PDFs, line-only for the sample/readiness text) plus the focused field.
  const [sourceItems, setSourceItems] = useState<SourceTextItem[] | null>(null);
  const [sourceText, setSourceText] = useState<string | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewPage, setPreviewPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [activeField, setActiveField] = useState<{ key: string; label: string } | null>(null);
  const sourceTokenRef = useRef(0);
  const source = sourceCopy[lang];
  const isSampleSource = sourceText === SAMPLE_INVOICE_TEXT;
  const inputRef = useRef<HTMLInputElement>(null);
  const copiedTimerRef = useRef<number | null>(null);
  // Escape on the client dialog only dismisses it, keeping the current
  // selection; Confirm / Continue without client remain the explicit choices.
  const clientDialogRef = useModalDialog<HTMLElement>(clientChoiceOpen && Boolean(clientSuggestion), () => setClientChoiceOpen(false));
  const upgradeDialogRef = useModalDialog<HTMLDivElement>(showUpgrade, () => setShowUpgrade(false), { lockScroll: true });

  // The field form is revealed only after extraction/sample, manual entry,
  // or a deep link to a field — not as a blank ~35-field form up front.
  const formRevealed = checked || manualEntry;

  const clearSource = useCallback(() => {
    sourceTokenRef.current += 1;
    setSourceItems(null);
    setSourceText(null);
    setSourceFile(null);
    setPreviewPage(1);
    setPageCount(0);
    setActiveField(null);
  }, []);

  const setTextSource = useCallback((text: string) => {
    sourceTokenRef.current += 1;
    setSourceItems(textSourceItems(text));
    setSourceText(text);
    setSourceFile(null);
    setPreviewPage(1);
    setPageCount(0);
    setActiveField(null);
  }, []);

  const activeValue = useMemo(() => {
    if (!activeField) return "";
    if (activeField.key.startsWith("line:")) {
      const [, index, key] = activeField.key.split(":");
      const line = data.lines[Number(index)];
      return line ? String(line[key as keyof typeof line] ?? "") : "";
    }
    const field = data[activeField.key as keyof InvoiceData];
    return field && typeof field === "object" && "value" in field ? field.value : "";
  }, [activeField, data]);

  const evidence = useMemo(
    () => (activeField ? findFieldEvidence(sourceItems, activeField.key, activeValue) : null),
    [activeField, activeValue, sourceItems],
  );

  // Follow the match to its page; render failures must not block review.
  useEffect(() => {
    if (evidence?.page && sourceFile && evidence.page !== previewPage) {
      setPreviewPage(evidence.page);
    }
  }, [evidence?.page, previewPage, sourceFile]);

  useEffect(() => {
    if (!sourceFile || !canvasRef.current) return;
    // Preview failure must not block extraction or validation.
    void renderPdfPage(sourceFile, previewPage, canvasRef.current).catch(() => undefined);
  }, [sourceFile, previewPage]);

  // Keep the matched line visible inside the text-source paper.
  useEffect(() => {
    if (!sourceText || evidence?.lineIndex == null || !stageRef.current) return;
    const mark = stageRef.current.querySelector<HTMLElement>("[data-source-match]");
    if (mark) {
      stageRef.current.scrollTop = Math.max(0, mark.offsetTop - stageRef.current.clientHeight / 2);
    }
  }, [sourceText, evidence?.lineIndex, evidence?.status]);

  const handleFieldFocus = useCallback(
    (field: { key: string; label: string }) => {
      const prefix = field.key.startsWith("supplier")
        ? `${t(lang, "supplier")} · `
        : field.key.startsWith("customer")
          ? `${t(lang, "customer")} · `
          : "";
      setActiveField({ key: field.key, label: `${prefix}${field.label}` });
    },
    [lang],
  );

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
    setTextSource(handoffText);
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
  }, [sample, setTextSource]);

  const xml = useMemo(() => buildUblXml(data), [data]);
  const result = useMemo(() => validateInvoice(data), [data]);
  const blockingIssues = result.issues.filter((issue) => issue.severity === "error").length;
  const warningIssues = result.issues.filter((issue) => issue.severity !== "error").length;
  const pdfStepState = fileName || manualEntry ? "complete" : "current";
  const fieldsStepState = conversionReady ? "complete" : formRevealed ? "current" : "upcoming";
  const xmlStepState = conversionReady ? "complete" : formRevealed && result.ok ? "current" : "upcoming";

  const loadSample = useCallback(() => {
    setData(extractInvoice(SAMPLE_INVOICE_TEXT));
    setTextSource(SAMPLE_INVOICE_TEXT);
    setFileName("sample-invoice.txt");
    setError(null);
    setConversionReady(false);
    setChecked(true);
    setManualEntry(false);
    setIsSample(true);
    setTab("fields");
  }, [setTextSource]);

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
      clearSource();
      setFileName(null);
      setChecked(false);
      setManualEntry(false);
      setIsSample(false);
      setTab("pdf");
      const pdfError = extracted.error;
      const size = pdfError?.userMessage.match(/[\d.]+/)?.[0] ?? "";
      setError(
        pdfError
          ? (copy.pdfErrors[pdfError.code as keyof typeof copy.pdfErrors] ?? copy.pdfErrors.UNKNOWN).replace("{size}", size)
          : copy.pdfErrors.UNKNOWN,
      );
      return;
    }

    if (!looksLikeInvoice(extracted.fullText)) {
      setData(EMPTY_INVOICE);
      clearSource();
      setFileName(null);
      setChecked(false);
      setManualEntry(false);
      setIsSample(false);
      setTab("pdf");
      setError(copy.notInvoice);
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
    setManualEntry(false);
    setIsSample(false);
    setTab("fields");
    const token = ++sourceTokenRef.current;
    setSourceText(null);
    setSourceItems(null);
    setSourceFile(file);
    setPreviewPage(1);
    setPageCount(extracted.pageCount);
    setActiveField(null);
    // Geometry for field-to-source highlighting; if it fails, fall back to
    // snippet-only evidence from the extracted text (no fake positions).
    void collectPdfSourceItems(file)
      .then((items) => { if (sourceTokenRef.current === token) setSourceItems(items); })
      .catch(() => {
        if (sourceTokenRef.current === token) setSourceItems(textSourceItems(extracted.fullText));
      });
  }

  async function onConvert() {
    if (!result.ok || conversionReady || converting) return;
    setError(null);
    setConverting(true);
    try {
      if (isSample) {
        // Built-in sample: no quota consumption, no history record.
        setConversionReady(true);
        setTab("xml");
        return;
      }
      if (!user) {
        if (quota.remaining <= 0) {
          setShowUpgrade(true);
          setError(copy.anonQuotaUsed);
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
      const message = e instanceof Error ? e.message : "";
      if (/limit reached/i.test(message)) {
        setShowUpgrade(true);
        setError(t(lang, "quota_full"));
      } else {
        setError(copy.convertFailed);
      }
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
        <p className="converter-quota-chip">{isSample ? copy.quotaChipSample : quota.adminTestMode
          ? (lang === "fr" ? `Mode test administrateur · ${quota.used.toLocaleString("fr-BE")} / ${quota.limit.toLocaleString("fr-BE")} unités de test` : lang === "nl" ? `Beheerder-testmodus · ${quota.used.toLocaleString("nl-BE")} / ${quota.limit.toLocaleString("nl-BE")} testeenheden` : `Admin test mode · ${quota.used.toLocaleString("en-GB")} / ${quota.limit.toLocaleString("en-GB")} test units`)
          : t(lang, "quota", { used: quota.used, limit: quota.limit }) + (!user ? (lang === "fr" ? " · essai anonyme (5/mois avec un compte gratuit)" : lang === "nl" ? " · anonieme proef (5/maand met een gratis account)" : " · anonymous trial (5/month with a free account)") : "")}</p>
      </div>

      <section className="workflow-progress" aria-label={t(lang, "convert_title")}>
        <div className="workflow-step" data-state={pdfStepState}><span className="workflow-step-badge">{pdfStepState === "complete" ? <CheckCircle2 className="size-4" /> : "01"}</span><span className="workflow-step-label">{sourceText ? copy.tabSource : "PDF"}</span></div>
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

      <div className="converter-mobile-tabs mt-6 flex gap-1 rounded-lg border border-border bg-surface p-1 lg:hidden" role="tablist" aria-label={t(lang, "convert_title")}>
        {(["pdf", "fields", "xml"] as const).map((id) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); requestAnimationFrame(() => document.querySelector(`.converter-${id}-panel`)?.scrollIntoView({ behavior: "smooth", block: "start" })); }} className={cn("min-h-11 flex-1 rounded-md px-1 py-2 text-[13px] leading-tight", tab === id ? "bg-accent text-accent-fg" : "text-muted")}>
            {id === "pdf" ? (sourceText ? copy.tabSource : "PDF") : id === "fields" ? copy.tabFields : t(lang, "xml_preview")}
          </button>
        ))}
      </div>

      {clientChoiceOpen && clientSuggestion ? <section ref={clientDialogRef} tabIndex={-1} data-autofocus className="mt-6 rounded-2xl border-2 border-accent/40 bg-accent/5 p-5" role="dialog" aria-modal="true" aria-label={clientText.dialogLabel}><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{clientText.found}</p><h2 className="mt-1 font-display text-xl">{clientText.foundQuestion.replace("{name}", clientSuggestion.name)}</h2><div className="mt-4"><ClientPicker value={selectedClient} onChange={setSelectedClient} /></div><div className="mt-3 flex flex-wrap gap-2"><Button type="button" onClick={() => { setSelectedClient(clientSuggestion); if (user) setSelectedWorkspaceClient(user.id, clientSuggestion.id); setClientChoiceOpen(false); }}>{clientText.confirm}</Button><Button type="button" variant="outline" onClick={() => { setSelectedClient(null); if (user) setSelectedWorkspaceClient(user.id, null); setClientChoiceOpen(false); }}>{clientText.continue}</Button></div></section> : null}
<div className="converter-panels converter-workspace mt-5 grid gap-4 lg:grid-cols-3">
        <section className={cn("converter-panel converter-pdf-panel rounded-2xl border border-border bg-elevated p-4", tab !== "pdf" && "hidden lg:block")}>
          <div className="converter-panel-heading">
            <div><p className="converter-panel-kicker">01 / {copy.sourceDocument}</p><h2>{isSampleSource ? copy.sampleTitle : t(lang, "drop_title")}</h2></div>
            <span className={cn("converter-state-pill", fileName ? "is-loaded" : "is-empty")}>{fileName ? (sourceText ? source.loadedText : source.loadedPdf) : copy.awaitingPdf}</span>
          </div>
          <div className="pdf-viewer">
            <div className="pdf-viewer-toolbar">
              <span className="pdf-viewer-app-mark"><FileText className="size-3.5" /></span>
              <span className="pdf-viewer-filename" title={isSampleSource ? copy.sampleFile : fileName ?? undefined}>{isSampleSource ? copy.sampleFile : fileName ?? (lang === "fr" ? "Aucun document sélectionné" : lang === "nl" ? "Geen document geselecteerd" : "No document selected")}</span>
              {sourceFile && pageCount > 1 ? (
                <span className="pdf-viewer-pager">
                  <button type="button" aria-label={source.prevPage} disabled={previewPage <= 1} onClick={() => setPreviewPage((page) => Math.max(1, page - 1))}><ChevronLeft className="size-3.5" /></button>
                  <span className="pdf-viewer-page-chip">{previewPage} / {pageCount}</span>
                  <button type="button" aria-label={source.nextPage} disabled={previewPage >= pageCount} onClick={() => setPreviewPage((page) => Math.min(pageCount, page + 1))}><ChevronRight className="size-3.5" /></button>
                </span>
              ) : (
                <span className="pdf-viewer-page-chip">{fileName ? (sourceText ? source.textChip : pageCount > 0 ? `1 / ${pageCount}` : "PDF") : "—"}</span>
              )}
            </div>
            <div ref={stageRef} className={cn("pdf-paper-stage", fileName ? "has-document" : "is-empty")}>
              {!fileName ? <div className="pdf-empty-state"><span className="pdf-empty-icon"><FileText className="size-7" /></span><strong>{lang === "fr" ? "Votre facture apparaîtra ici" : lang === "nl" ? "Uw factuur verschijnt hier" : "Your invoice will appear here"}</strong><p>{t(lang, "drop_hint")}</p><span className="pdf-empty-privacy"><Lock className="size-3.5" />{lang === "fr" ? "Traité dans le navigateur" : lang === "nl" ? "Verwerkt in de browser" : "Processed in your browser"}</span></div> : null}
              {isSampleSource ? (
                <SampleInvoicePaper lang={lang} activeValue={activeValue} stamp={copy.sampleStamp} />
              ) : sourceText ? (
                <div className="pdf-text-paper" aria-label={fileName ?? undefined}>
                  {sourceText.split(/\n/).map((line) => line.trim()).filter(Boolean).map((line, index) => (
                    <span
                      key={index}
                      className={cn("pdf-text-line", evidence?.lineIndex === index && (evidence.status === "found" || evidence.status === "partial") && "is-source-match")}
                      data-source-match={evidence?.lineIndex === index && (evidence.status === "found" || evidence.status === "partial") ? true : undefined}
                    >{line}</span>
                  ))}
                </div>
              ) : null}
              <div className={cn("pdf-canvas-wrap", sourceText && "hidden")}>
                <canvas ref={canvasRef} className="pdf-document-canvas" />
                {evidence && evidence.page === previewPage
                  ? evidence.rects.map((rect, index) => (
                      <span
                        key={index}
                        aria-hidden="true"
                        className={cn("pdf-source-highlight", evidence.status === "partial" && "is-partial")}
                        style={{
                          left: `${rect.left * 100}%`,
                          top: `${rect.top * 100}%`,
                          width: `${Math.max(rect.width * 100, 0.8)}%`,
                          height: `${Math.max(rect.height * 100, 1.2)}%`,
                        }}
                      />
                    ))
                  : null}
              </div>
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
              <span role="status" aria-live="polite" className={cn("rounded-full px-3 py-1 text-xs font-bold tracking-wide", result.ok ? (warningIssues > 0 ? "bg-warn/20 text-warn" : "bg-accent text-accent-fg") : "bg-danger/10 text-danger")}>
                {result.ok ? (conversionReady ? copy.passReady : warningIssues > 0 ? copy.passWarnings(warningIssues) : copy.passReview) : copy.fail(blockingIssues)}
              </span>
            ) : (
              <span role="status" className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted">{copy.waiting}</span>
            )}
          </div>
          {formRevealed ? (
            <>
              <p className="mb-4 text-xs text-muted">{result.ok && warningIssues > 0 && !conversionReady ? copy.warnBody : result.ok && isSample ? copy.quotaSample : result.ok ? (conversionReady ? copy.readyBody : copy.passBody) : copy.failBody}</p>
              {activeField && evidence ? (
                <div className="source-evidence" data-status={evidence.status} role="status">
                  <ScanSearch className="size-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="source-evidence-title">{activeField.label}{activeValue ? <> · <span className="source-evidence-value">{activeValue}</span></> : null}</p>
                    <p className="source-evidence-body">
                      {evidence.status === "found"
                        ? sourceText ? source.foundText : source.found(evidence.page ?? previewPage)
                        : evidence.status === "partial"
                          ? sourceText ? source.partialText(evidence.matchedText ?? "") : source.partial(evidence.page ?? previewPage, evidence.matchedText ?? "")
                          : evidence.status === "not-found"
                            ? source.notFound
                            : evidence.status === "empty"
                              ? source.empty
                              : evidence.status === "generic"
                                ? source.generic
                                : source.noSource}
                      {(evidence.status === "found" || evidence.status === "partial") && evidence.matchCount > 1 ? <> {source.matches(evidence.matchCount)}</> : null}
                    </p>
                    {evidence.snippet ? <p className="source-evidence-snippet">“{evidence.snippet}”</p> : null}
                  </div>
                  {(evidence.status === "found" || evidence.status === "partial") && !sourceText ? (
                    <Button type="button" variant="outline" size="sm" className="lg:hidden" onClick={() => setTab("pdf")}>{source.showInPdf}</Button>
                  ) : null}
                  <button type="button" className="source-evidence-clear" aria-label={source.clear} title={source.clear} onClick={() => setActiveField(null)}>
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <p className="source-evidence-hint"><ScanSearch className="size-3.5" aria-hidden="true" />{source.hint}</p>
              )}
              <InvoiceForm data={data} onChange={(next) => { setData(next); setConversionReady(false); setIsSample(false); }} lang={lang} onFieldFocus={handleFieldFocus} />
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
              <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => { clearSource(); setManualEntry(true); setIsSample(false); setTab("fields"); }}>
                {copy.manual}
              </Button>
            </div>
          )}
        </section>

        <section className={cn("converter-panel converter-xml-panel flex flex-col rounded-2xl border border-border bg-elevated p-4", tab !== "xml" && "hidden lg:block")}>
          <div className="sticky top-0 z-10 -mx-4 -mt-4 border-b border-border bg-elevated/95 px-4 pb-3 pt-4 backdrop-blur lg:static lg:mx-0 lg:mt-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="flex min-w-0 flex-col gap-3">
              <div>
                <p className="converter-panel-kicker">03 / {copy.prepareStep.toUpperCase()}</p>
                <h2 className="mt-1 text-sm font-medium">{t(lang, "xml_preview")}</h2>
                <p className="mt-1 text-xs text-muted" role="status">
                  {isSample ? (conversionReady ? copy.quotaSampleAfter : copy.quotaSample) : conversionReady ? copy.quotaAfter : copy.quotaBefore(quotaLoaded ? quota.remaining : null, Boolean(quota.adminTestMode))}
                </p>
              </div>
              <div data-mobile-xml-actions className="sticky bottom-2 z-20 grid w-full grid-cols-1 gap-2 min-w-0 rounded-xl border border-border bg-elevated/95 p-2 shadow-lg backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
                <Button className="h-auto min-h-11 w-full min-w-0 whitespace-normal text-center leading-tight" type="button" size="sm" disabled={!result.ok || conversionReady || converting} onClick={() => void onConvert()}>{converting ? <Loader2 className="size-4 animate-spin" /> : conversionReady ? <CheckCircle2 className="size-4" /> : null}{converting ? copy.preparing : conversionReady ? copy.prepared : isSample ? copy.prepareSampleButton : copy.prepareButton}</Button>
                <Button className="h-auto min-h-11 w-full min-w-0 whitespace-normal text-center leading-tight" type="button" variant="outline" size="sm" disabled={!conversionReady} onClick={() => void onCopy()} aria-live="polite"><Copy className="size-4" />{copied ? t(lang, "copied") : t(lang, "copy_xml")}</Button>
                <Button className="h-auto min-h-11 w-full min-w-0 whitespace-normal text-center leading-tight" type="button" variant={conversionReady ? "default" : "outline"} size="sm" disabled={!conversionReady} onClick={onDownload}><Download className="size-4" />{t(lang, "download_xml")}</Button>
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
          {conversionReady ? (
            <p data-bis-badge role="status" className={cn("mt-3 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-3.5 py-2 text-xs font-bold", warningIssues > 0 ? "bg-warn/20 text-warn" : "bg-accent-soft text-accent")}>
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              {warningIssues > 0 ? copy.bisBadgeWarnings(warningIssues) : copy.bisBadge}
            </p>
          ) : null}
          <pre className={cn("converter-xml-pre mt-3 max-h-[70vh] min-w-0 flex-1 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-bg p-3 font-mono text-[11px] leading-relaxed text-fg [overflow-wrap:anywhere]", !conversionReady && "opacity-40 select-none")} aria-label={conversionReady ? copy.xmlGeneratedLabel : copy.xmlLockedLabel}>{conversionReady ? xml : isSample ? copy.xmlLockedSample : copy.xmlLocked}</pre>
        </section>
      </div>

      {showUpgrade ? <div className="fixed inset-0 z-50 grid place-items-center bg-fg/40 p-4" onClick={() => setShowUpgrade(false)}><div ref={upgradeDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="upgrade-title" className="w-full max-w-md rounded-2xl border border-border bg-elevated p-6" onClick={(event) => event.stopPropagation()}><h3 id="upgrade-title" className="font-display text-2xl">{t(lang, "quota_full")}</h3><p className="mt-2 text-sm text-muted">{t(lang, "convert_sub")}</p><div className="mt-5 flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => setShowUpgrade(false)}>{t(lang, "continue")}</Button><Button asChild><Link to="/pricing">{t(lang, "upgrade")}</Link></Button></div></div></div> : null}
    </main>
  );
}
