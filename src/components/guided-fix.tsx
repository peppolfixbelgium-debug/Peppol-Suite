import { ArrowRight, CheckCircle2, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ValidationResult } from "@/lib/peppol/types";
import { t, type Lang } from "@/lib/peppol/i18n";

const issueCopy: Record<string, Partial<Record<Lang, { action: string }>>> = {
  "BR-02": { en: { action: "Add the invoice number in the invoice details." }, fr: { action: "Ajoutez le numéro de facture dans les détails." }, nl: { action: "Voeg het factuurnummer toe bij de factuurgegevens." } },
  "BR-06": { en: { action: "Add the legal seller name." }, fr: { action: "Ajoutez la raison sociale du vendeur." }, nl: { action: "Voeg de wettelijke naam van de verkoper toe." } },
  "BR-07": { en: { action: "Add the legal buyer name." }, fr: { action: "Ajoutez la raison sociale de l’acheteur." }, nl: { action: "Voeg de wettelijke naam van de koper toe." } },
  "BR-08": { en: { action: "Complete the seller street, postcode and city." }, fr: { action: "Complétez la rue, le code postal et la ville du vendeur." }, nl: { action: "Vul straat, postcode en stad van de verkoper aan." } },
  "BR-10": { en: { action: "Complete the buyer street, postcode and city." }, fr: { action: "Complétez la rue, le code postal et la ville de l’acheteur." }, nl: { action: "Vul straat, postcode en stad van de koper aan." } },
  "BR-CO-09": { en: { action: "Add the seller VAT number." }, fr: { action: "Ajoutez le numéro de TVA du vendeur." }, nl: { action: "Voeg het btw-nummer van de verkoper toe." } },
  "BR-CO-26": { en: { action: "Add the buyer VAT number." }, fr: { action: "Ajoutez le numéro de TVA de l’acheteur." }, nl: { action: "Voeg het btw-nummer van de koper toe." } },
  "PEPPOL-EN16931-R003": { en: { action: "Add a buyer reference or purchase-order reference." }, fr: { action: "Ajoutez une référence acheteur ou un bon de commande." }, nl: { action: "Voeg een kopersreferentie of bestelbonreferentie toe." } },
  "BR-13": { en: { action: "Check the invoice net total." }, fr: { action: "Vérifiez le total hors TVA." }, nl: { action: "Controleer het factuurtotaal exclusief btw." } },
  "BR-14": { en: { action: "Check the VAT total." }, fr: { action: "Vérifiez le total de TVA." }, nl: { action: "Controleer het btw-totaal." } },
  "BR-15": { en: { action: "Check the amount due." }, fr: { action: "Vérifiez le montant dû." }, nl: { action: "Controleer het te betalen bedrag." } },
  "BR-16": { en: { action: "Add at least one invoice line." }, fr: { action: "Ajoutez au moins une ligne de facture." }, nl: { action: "Voeg minstens één factuurregel toe." } },
};

function actionFor(code: string, lang: Lang, fallback: string): string {
  return issueCopy[code]?.[lang]?.action ?? issueCopy[code]?.en?.action ?? fallback;
}

export function GuidedFix({ result, lang }: { result: ValidationResult; lang: Lang }) {
  const blocking = result.issues.filter((issue) => issue.severity === "error");
  return (
    <section aria-labelledby="guided-fix-title" className="rounded-2xl border border-border bg-elevated p-4">
      <div className="flex items-start gap-3">
        {result.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" /> : <CircleAlert className="mt-0.5 size-5 shrink-0 text-danger" />}
        <div className="min-w-0 flex-1">
          <h3 id="guided-fix-title" className="text-sm font-semibold">{t(lang, "guided_title")}</h3>
          <p className="mt-1 text-xs text-muted">{result.ok ? t(lang, "guided_ready") : t(lang, "guided_sub")}</p>
        </div>
      </div>
      {!result.ok ? (
        <div className="mt-4 grid gap-2">
          {blocking.slice(0, 5).map((issue) => (
            <div key={issue.code + issue.message} className="rounded-xl border border-border bg-surface p-3">
              <p className="text-sm font-medium">{issue.code}: {issue.message}</p>
              <p className="mt-1 text-xs text-muted">{actionFor(issue.code, lang, issue.hint)}</p>
            </div>
          ))}
          {blocking.length > 5 ? <p className="text-xs text-muted">{t(lang, "guided_more", { count: blocking.length - 5 })}</p> : null}
          <Button asChild className="mt-2 w-full sm:w-auto"><a href="/converter">{t(lang, "guided_open_converter")} <ArrowRight className="size-4" /></a></Button>
        </div>
      ) : null}
    </section>
  );
}
