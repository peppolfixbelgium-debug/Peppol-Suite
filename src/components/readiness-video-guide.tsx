import { useState } from "react";
import { ArrowRight, CheckCircle2, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/peppol/prefs";

type Step = { title: string; body: string; label: string };

const copy: Record<Lang, { eyebrow: string; title: string; intro: string; play: string; close: string; next: string; back: string; restart: string; steps: Step[] }> = {
  en: { eyebrow: "Quick guide · 60 sec", title: "From PDF invoice to Peppol-ready", intro: "See the complete workflow before you start. You can pause, go back, or jump straight into the tool.", play: "Watch how it works", close: "Close guide", next: "Next", back: "Back", restart: "Restart", steps: [
    { label: "01", title: "Upload your invoice", body: "Drop a PDF or choose a file. Peppol Suite extracts the invoice fields for you." },
    { label: "02", title: "Review what was found", body: "Check the readiness areas and the extracted parties, payment details, amounts, and lines." },
    { label: "03", title: "Fix the gaps", body: "If a required field is missing, Guided Fix points you to the exact field that needs attention." },
    { label: "04", title: "Validate and get ready", body: "Run the checks again. When the invoice passes, the readiness state confirms it is ready for the next step." },
    { label: "05", title: "Generate and download XML", body: "Open the converter to generate the Peppol XML, then copy or download it for your Access Point or workflow." },
  ] },
  fr: { eyebrow: "Guide rapide · 60 s", title: "Du PDF à une facture prête pour Peppol", intro: "Découvrez le parcours complet avant de commencer. Vous pouvez mettre en pause, revenir en arrière ou ouvrir directement l’outil.", play: "Voir comment ça marche", close: "Fermer le guide", next: "Suivant", back: "Retour", restart: "Recommencer", steps: [
    { label: "01", title: "Importez votre facture", body: "Déposez un PDF ou choisissez un fichier. Peppol Suite extrait les champs de la facture." },
    { label: "02", title: "Vérifiez les données", body: "Consultez les contrôles et les données extraites : parties, paiement, montants et lignes." },
    { label: "03", title: "Corrigez les écarts", body: "Si un champ requis manque, les corrections guidées vous indiquent exactement où intervenir." },
    { label: "04", title: "Validez et préparez", body: "Relancez les contrôles. Lorsque la facture passe, l’état de préparation confirme l’étape suivante." },
    { label: "05", title: "Générez et téléchargez le XML", body: "Ouvrez le convertisseur pour générer le XML Peppol, puis copiez-le ou téléchargez-le pour votre Access Point ou votre workflow." },
  ] },
  nl: { eyebrow: "Snelle gids · 60 sec", title: "Van PDF-factuur naar Peppol-klaar", intro: "Bekijk de volledige workflow voordat u start. U kunt pauzeren, teruggaan of meteen naar de tool gaan.", play: "Bekijk hoe het werkt", close: "Gids sluiten", next: "Volgende", back: "Terug", restart: "Opnieuw", steps: [
    { label: "01", title: "Upload uw factuur", body: "Sleep een PDF of kies een bestand. Peppol Suite haalt de factuurvelden voor u uit het document." },
    { label: "02", title: "Controleer de gegevens", body: "Bekijk de gereedheidscontroles en de gevonden partijen, betaalgegevens, bedragen en regels." },
    { label: "03", title: "Los ontbrekende gegevens op", body: "Als een verplicht veld ontbreekt, toont Begeleide correcties precies welk veld u moet aanpassen." },
    { label: "04", title: "Valideer en maak klaar", body: "Voer de controles opnieuw uit. Als de factuur slaagt, bevestigt de gereedheidsstatus de volgende stap." },
    { label: "05", title: "Genereer en download XML", body: "Open de converter om Peppol XML te genereren en kopieer of download het voor uw Access Point of workflow." },
  ] },
};

export function ReadinessVideoGuide({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const current = t.steps[step];
  return <section aria-label={t.title} className="mb-6 rounded-3xl border border-border bg-elevated p-5 shadow-soft sm:p-6">
    {!open ? <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-4"><div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-fg"><Play className="ml-0.5 size-5 fill-current" /></div><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{t.eyebrow}</p><h2 className="mt-1 font-display text-2xl">{t.title}</h2><p className="mt-1 max-w-2xl text-sm text-muted">{t.intro}</p></div></div><Button type="button" onClick={() => { setStep(0); setOpen(true); }} className="shrink-0">{t.play} <Play className="size-4 fill-current" /></Button></div> : <div><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{t.eyebrow}</p><h2 className="mt-1 font-display text-2xl">{t.title}</h2></div><Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t.close}</Button></div><div className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface"><div className="grid min-h-64 place-items-center p-8 text-center sm:min-h-72"><div className="max-w-xl"><div className="mx-auto grid size-14 place-items-center rounded-full bg-accent-soft text-accent"><span className="text-sm font-bold">{current.label}</span></div><h3 className="mt-5 font-display text-2xl">{current.title}</h3><p className="mt-3 text-sm leading-6 text-muted">{current.body}</p>{step === t.steps.length - 1 ? <Button asChild className="mt-5"><a href="/converter">Open converter <ArrowRight className="size-4" /></a></Button> : null}</div></div><div className="border-t border-border p-4"><div className="flex gap-1.5" aria-label={`${step + 1} / ${t.steps.length}`}>{t.steps.map((item, index) => <button key={item.label} type="button" aria-label={item.title} onClick={() => setStep(index)} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-accent" : "bg-border"}`} />)}</div><div className="mt-4 flex flex-wrap items-center justify-between gap-2"><Button type="button" variant="ghost" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>{t.back}</Button><span className="flex items-center gap-1 text-xs text-muted"><CheckCircle2 className="size-3.5" />{step + 1}/{t.steps.length}</span>{step === t.steps.length - 1 ? <Button type="button" variant="outline" onClick={() => setStep(0)}>{t.restart} <RotateCcw className="size-4" /></Button> : <Button type="button" onClick={() => setStep((value) => Math.min(t.steps.length - 1, value + 1))}>{t.next} <ArrowRight className="size-4" /></Button>}</div></div></div></div>}
  </section>;
}
