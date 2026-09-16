import { HelpCircle } from "lucide-react";
import type { Lang } from "@/lib/peppol/i18n";

const copy = {
  en: {
    title: "How this check works",
    sub: "Review what was extracted, fix anything blocking readiness, then continue to conversion.",
    steps: ["Upload a PDF or use the demo", "Review the extracted invoice data", "Fix blocking checks, then convert"],
  },
  fr: {
    title: "Comment fonctionne ce contrôle",
    sub: "Vérifiez les données extraites, corrigez ce qui bloque la préparation, puis passez à la conversion.",
    steps: ["Importez un PDF ou utilisez la démo", "Vérifiez les données de facture extraites", "Corrigez les contrôles bloquants, puis convertissez"],
  },
  nl: {
    title: "Zo werkt deze controle",
    sub: "Controleer de geëxtraheerde gegevens, herstel wat de gereedheid blokkeert en ga daarna door naar conversie.",
    steps: ["Upload een PDF of gebruik de demo", "Controleer de geëxtraheerde factuurgegevens", "Los blokkerende controles op en converteer"],
  },
} as const;

export function ReadinessContextHelp({ lang }: { lang: Lang }) {
  const text = copy[lang];
  return (
    <section aria-label={text.title} className="mb-6 rounded-2xl border border-border bg-elevated p-4">
      <div className="flex items-start gap-3">
        <HelpCircle className="mt-0.5 size-4 shrink-0 text-accent" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">{text.title}</p>
          <p className="mt-1 text-sm text-muted">{text.sub}</p>
          <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            {text.steps.map((step, index) => <li key={step} className="font-medium">{index + 1}. {step}</li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}
