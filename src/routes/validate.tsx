import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { IssuesList } from "@/components/issues-list";
import { VersionReadiness } from "@/components/version-readiness";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { validateUblXml } from "@/lib/peppol/validate";

export const Route = createFileRoute("/validate")({ component: ValidatePage });

function ValidatePage() {
  const lang = usePrefs((s) => s.lang);
  const [xml, setXml] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [emptyError, setEmptyError] = useState(false);
  const result = useMemo(() => (submitted ? validateUblXml(submitted) : null), [submitted]);

  return (
    <main className="mx-auto w-full max-w-4xl min-w-0 px-4 py-10">
      <h1 className="font-display text-3xl tracking-tight">{t(lang, "validate_title")}</h1>
      <p className="mt-2 text-muted">{t(lang, "validate_sub")}</p>
      <VersionReadiness lang={lang} compact />
      <Textarea
        className="mt-6 min-h-44 w-full min-w-0 font-mono text-xs" aria-label={t(lang, "validate_paste")}
        value={xml}
        onChange={(e) => { setXml(e.target.value); if (e.target.value.trim()) setEmptyError(false); }} aria-invalid={emptyError} aria-describedby={emptyError ? "validate-empty-error" : undefined}
        placeholder={t(lang, "validate_paste")}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" onClick={() => { if (!xml.trim()) { setEmptyError(true); setSubmitted(""); document.querySelector<HTMLTextAreaElement>("textarea")?.focus(); return; } setEmptyError(false); setSubmitted(xml); }}>
          {t(lang, "validate_run")}
        </Button>
        <label className="inline-flex h-11 cursor-pointer items-center rounded-md border border-border px-4 text-sm">
          {lang === "fr" ? "Importer un XML" : lang === "nl" ? "XML uploaden" : "Upload XML"}
          <input
            type="file"
            accept=".xml,application/xml,text/xml"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const text = await f.text();
              setXml(text);
              setSubmitted(text);
            }}
          />
        </label>
      </div>
      {emptyError ? <p id="validate-empty-error" role="alert" className="mt-3 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">{lang === "fr" ? "Collez d’abord du XML UBL ou importez un fichier XML." : lang === "nl" ? "Plak eerst UBL-XML of upload een XML-bestand." : "Paste UBL XML first, or upload an XML file."}</p> : null}
      {result ? (
        <div className="mt-8 min-w-0" aria-live="polite">
          <div className="mb-3 flex flex-wrap gap-2 text-sm" role="status">
            <span className="rounded-full border border-border px-3 py-1 font-semibold">{result.ok ? (lang === "fr" ? "RÉUSSI" : lang === "nl" ? "GESLAAGD" : "PASS") : (lang === "fr" ? "ÉCHEC" : lang === "nl" ? "MISLUKT" : "FAIL")}</span>
            <span className="rounded-full border border-border px-3 py-1">{result.issues.filter(i=>i.severity==="error").length} {lang==="fr"?"erreurs":lang==="nl"?"fouten":"errors"}</span>
            <span className="rounded-full border border-border px-3 py-1">{result.issues.filter(i=>i.severity!=="error").length} {lang==="fr"?"avertissements":lang==="nl"?"waarschuwingen":"warnings"}</span>
            <button type="button" className="min-h-9 rounded-full border border-border px-3" onClick={()=>{setXml("");setSubmitted("");setEmptyError(false);}}>{lang==="fr"?"Effacer":lang==="nl"?"Wissen":"Clear"}</button>
          </div>
          <IssuesList result={result} lang={lang} />
        </div>
      ) : null}
    </main>
  );
}
