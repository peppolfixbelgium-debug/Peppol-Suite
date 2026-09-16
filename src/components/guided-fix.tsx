import { ArrowRight, CheckCircle2, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ValidationResult } from "@/lib/peppol/types";
import type { Lang } from "@/lib/peppol/i18n";

const copy: Record<Lang, { title: string; sub: string; ready: string; more: (count: number) => string; open: string; fix: string }> = {
  en: { title: "Guided fixes", sub: "Fix these blocking items in the converter, then validate again.", ready: "All blocking checks pass. Review the fields, then continue to conversion.", more: (count) => `+${count} more blocking issue(s)`, open: "Open converter & fix", fix: "Fix this" },
  fr: { title: "Corrections guidées", sub: "Corrigez ces éléments bloquants dans le convertisseur, puis validez à nouveau.", ready: "Tous les contrôles bloquants sont réussis. Vérifiez les champs, puis passez à la conversion.", more: (count) => `+${count} autre(s) anomalie(s) bloquante(s)`, open: "Ouvrir le convertisseur et corriger", fix: "Corriger" },
  nl: { title: "Begeleide correcties", sub: "Corrigeer deze blokkerende punten in de omzetter en valideer daarna opnieuw.", ready: "Alle blokkerende controles zijn geslaagd. Controleer de velden en ga daarna verder met converteren.", more: (count) => `+${count} meer blokkerende problemen`, open: "Omzetter openen en corrigeren", fix: "Dit corrigeren" },
};

const issueCopy: Record<string, Partial<Record<Lang, string>>> = {
  "BR-02": { en: "Add the invoice number in the invoice details.", fr: "Ajoutez le numéro de facture dans les détails.", nl: "Voeg het factuurnummer toe bij de factuurgegevens." },
  "BR-06": { en: "Add the legal seller name.", fr: "Ajoutez la raison sociale du vendeur.", nl: "Voeg de wettelijke naam van de verkoper toe." },
  "BR-07": { en: "Add the legal buyer name.", fr: "Ajoutez la raison sociale de l’acheteur.", nl: "Voeg de wettelijke naam van de koper toe." },
  "BR-08": { en: "Complete the seller street, postcode and city.", fr: "Complétez la rue, le code postal et la ville du vendeur.", nl: "Vul straat, postcode en stad van de verkoper aan." },
  "BR-10": { en: "Complete the buyer street, postcode and city.", fr: "Complétez la rue, le code postal et la ville de l’acheteur.", nl: "Vul straat, postcode en stad van de koper aan." },
  "BR-CO-09": { en: "Add the seller VAT number.", fr: "Ajoutez le numéro de TVA du vendeur.", nl: "Voeg het btw-nummer van de verkoper toe." },
  "BR-CO-26": { en: "Add the buyer VAT number.", fr: "Ajoutez le numéro de TVA de l’acheteur.", nl: "Voeg het btw-nummer van de koper toe." },
  "PEPPOL-EN16931-R003": { en: "Add a buyer reference or purchase-order reference.", fr: "Ajoutez une référence acheteur ou un bon de commande.", nl: "Voeg een kopersreferentie of bestelbonreferentie toe." },
  "BR-13": { en: "Check the invoice net total.", fr: "Vérifiez le total hors TVA.", nl: "Controleer het factuurtotaal exclusief btw." },
  "BR-14": { en: "Check the VAT total.", fr: "Vérifiez le total de TVA.", nl: "Controleer het btw-totaal." },
  "BR-15": { en: "Check the amount due.", fr: "Vérifiez le montant dû.", nl: "Controleer het te betalen bedrag." },
  "BR-16": { en: "Add at least one invoice line.", fr: "Ajoutez au moins une ligne de facture.", nl: "Voeg minstens één factuurregel toe." },
};

const targetFor: Record<string, string> = {
  "BR-02": "invoice-field-invoiceNumber",
  "BR-06": "invoice-field-supplierName",
  "BR-07": "invoice-field-customerName",
  "BR-08": "invoice-field-supplierStreet",
  "BR-10": "invoice-field-customerStreet",
  "BR-CO-09": "invoice-field-supplierVat",
  "BR-CO-26": "invoice-field-customerVat",
  "PEPPOL-EN16931-R003": "invoice-field-buyerReference",
  "BR-13": "invoice-field-netAmount",
  "BR-14": "invoice-field-vatAmount",
  "BR-15": "invoice-field-payableAmount",
  "BR-16": "invoice-lines",
};

function actionFor(code: string, lang: Lang, fallback: string): string {
  return issueCopy[code]?.[lang] ?? issueCopy[code]?.en ?? fallback;
}

export function GuidedFix({ result, lang }: { result: ValidationResult; lang: Lang }) {
  const blocking = result.issues.filter((issue) => issue.severity === "error");
  const labels = copy[lang];
  return (
    <section aria-labelledby="guided-fix-title" className="rounded-2xl border border-border bg-elevated p-4">
      <div className="flex items-start gap-3">
        {result.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" /> : <CircleAlert className="mt-0.5 size-5 shrink-0 text-danger" />}
        <div className="min-w-0 flex-1">
          <h3 id="guided-fix-title" className="text-sm font-semibold">{labels.title}</h3>
          <p className="mt-1 text-xs text-muted">{result.ok ? labels.ready : labels.sub}</p>
        </div>
      </div>
      {!result.ok ? (
        <div className="mt-4 grid gap-2">
          {blocking.slice(0, 5).map((issue) => {
            const target = targetFor[issue.code];
            return (
              <div key={issue.code + issue.message} className="rounded-xl border border-border bg-surface p-3">
                <p className="text-sm font-medium">{issue.code}: {issue.message}</p>
                <p className="mt-1 text-xs text-muted">{actionFor(issue.code, lang, issue.hint)}</p>
                {target ? (
                  <Button asChild variant="outline" size="sm" className="mt-3">
                    <a href={`/converter#${target}`}>{labels.fix} <ArrowRight className="size-4" /></a>
                  </Button>
                ) : null}
              </div>
            );
          })}
          {blocking.length > 5 ? <p className="text-xs text-muted">{labels.more(blocking.length - 5)}</p> : null}
          <Button asChild className="mt-2 w-full sm:w-auto"><a href="/converter">{labels.open} <ArrowRight className="size-4" /></a></Button>
        </div>
      ) : null}
    </section>
  );
}
