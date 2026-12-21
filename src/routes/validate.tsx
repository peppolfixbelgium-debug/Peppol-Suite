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

const copy = {
  en: { upload: "Upload XML", pass: "PASS — no blocking checks failed", passWarnings: "PASS WITH WARNINGS — review the warnings below", fail: "FAIL — blocking checks failed; see the issues below" },
  fr: { upload: "Importer un XML", pass: "RÉUSSI — aucun contrôle bloquant en échec", passWarnings: "RÉUSSI AVEC AVERTISSEMENTS — vérifiez les avertissements ci-dessous", fail: "ÉCHEC — des contrôles bloquants ont échoué ; voir les problèmes ci-dessous" },
  nl: { upload: "XML uploaden", pass: "GESLAAGD — geen blokkerende controles mislukt", passWarnings: "GESLAAGD MET WAARSCHUWINGEN — controleer de waarschuwingen hieronder", fail: "MISLUKT — blokkerende controles mislukt; zie de problemen hieronder" },
} as const;

function ValidatePage() {
  const lang = usePrefs((s) => s.lang);
  const text = copy[lang];
  const [xml, setXml] = useState("");
  const [submitted, setSubmitted] = useState("");
  const result = useMemo(() => (submitted ? validateUblXml(submitted) : null), [submitted]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-3xl tracking-tight">{t(lang, "validate_title")}</h1>
      <p className="mt-2 text-muted">{t(lang, "validate_sub")}</p>
      <p className="mt-2 text-sm text-muted">{t(lang, "validate_zugferd_note")}</p>
      <VersionReadiness lang={lang} compact />
      <Textarea
        className="mt-6"
        value={xml}
        onChange={(e) => setXml(e.target.value)}
        placeholder={t(lang, "validate_paste")}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" onClick={() => setSubmitted(xml)}>
          {t(lang, "validate_run")}
        </Button>
        <label className="inline-flex h-11 cursor-pointer items-center rounded-md border border-border px-4 text-sm">
          {text.upload}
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
      {result ? (
        <div className="mt-8">
          <p role="status" className="mb-3 rounded-xl border border-border bg-elevated p-3 text-sm font-semibold">
            {result.ok ? (result.issues.length ? text.passWarnings : text.pass) : text.fail}
          </p>
          <IssuesList result={result} lang={lang} />
        </div>
      ) : null}
    </main>
  );
}
