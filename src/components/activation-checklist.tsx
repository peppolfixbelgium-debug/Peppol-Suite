import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/peppol/prefs";

const STORAGE_KEY = "peppol-suite-phase2-activation";
type Step = { id: string; title: string; detail: string; to: "/converter" | "/bulk" | "/readiness" };

const COPY = {
  en: { kicker: "GETTING STARTED", title: "Get to your first useful result", body: "A short path from sign-in to repeatable invoice processing. Progress is stored only in this browser.", open: "Open →", aria: "Getting started checklist", markDone: (t: string) => `Mark ${t} complete`, markUndone: (t: string) => `Mark ${t} incomplete`, steps: [
    { id: "convert", title: "Convert your first invoice", detail: "Upload a PDF and reach the XML result.", to: "/converter" },
    { id: "review", title: "Review the generated XML", detail: "Check the result before downloading or using it.", to: "/readiness" },
    { id: "bulk", title: "Try a small batch", detail: "Process multiple PDFs and inspect the readiness summary.", to: "/bulk" },
  ] as Step[] },
  fr: { kicker: "POUR COMMENCER", title: "Obtenez votre premier résultat utile", body: "Un parcours court, de la connexion au traitement répété des factures. La progression est stockée uniquement dans ce navigateur.", open: "Ouvrir →", aria: "Liste de démarrage", markDone: (t: string) => `Marquer ${t} comme terminé`, markUndone: (t: string) => `Marquer ${t} comme non terminé`, steps: [
    { id: "convert", title: "Convertissez votre première facture", detail: "Importez un PDF et obtenez le XML.", to: "/converter" },
    { id: "review", title: "Vérifiez le XML généré", detail: "Contrôlez le résultat avant de le télécharger ou de l’utiliser.", to: "/readiness" },
    { id: "bulk", title: "Essayez un petit lot", detail: "Traitez plusieurs PDF et examinez le résumé de préparation.", to: "/bulk" },
  ] as Step[] },
  nl: { kicker: "AAN DE SLAG", title: "Behaal uw eerste bruikbare resultaat", body: "Een kort pad van aanmelden naar herhaalbare factuurverwerking. Voortgang wordt alleen in deze browser bewaard.", open: "Openen →", aria: "Checklist om te starten", markDone: (t: string) => `Markeer ${t} als voltooid`, markUndone: (t: string) => `Markeer ${t} als niet voltooid`, steps: [
    { id: "convert", title: "Converteer uw eerste factuur", detail: "Upload een pdf en bereik het XML-resultaat.", to: "/converter" },
    { id: "review", title: "Controleer de gegenereerde XML", detail: "Controleer het resultaat vóór downloaden of gebruik.", to: "/readiness" },
    { id: "bulk", title: "Probeer een kleine batch", detail: "Verwerk meerdere pdf’s en bekijk het gereedheidsoverzicht.", to: "/bulk" },
  ] as Step[] },
} as const;

export function ActivationChecklist() {
  const lang = usePrefs((s) => s.lang);
  const copy = COPY[lang];
  const STEPS = copy.steps;
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) { // eslint-disable-next-line react-hooks/set-state-in-effect
        setCompleted(saved.filter((value): value is string => typeof value === "string"));
      }
    } catch {
      /* local-only enhancement */
    }
  }, []);

  function toggle(id: string) {
    const next = completed.includes(id) ? completed.filter((value) => value !== id) : [...completed, id];
    setCompleted(next);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* local-only enhancement */ }
  }

  const done = STEPS.filter((step) => completed.includes(step.id)).length;
  if (done === STEPS.length) return null;

  return (
    <section className="mt-7 rounded-2xl border border-accent/30 bg-accent/5 p-5" aria-label={copy.aria}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{copy.kicker}</p>
          <h2 className="mt-1 font-display text-2xl">{copy.title}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">{copy.body}</p>
        </div>
        <span className="rounded-full border border-border bg-elevated px-3 py-1 text-xs font-semibold">{done}/{STEPS.length}</span>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {STEPS.map((step) => {
          const isDone = completed.includes(step.id);
          return (
            <article key={step.id} className="rounded-xl border border-border bg-elevated p-4">
              <div className="flex items-start gap-3">
                <button type="button" onClick={() => toggle(step.id)} aria-pressed={isDone} aria-label={isDone ? copy.markUndone(step.title) : copy.markDone(step.title)} className="mt-0.5 shrink-0">
                  <CheckCircle2 className={`size-5 ${isDone ? "text-accent" : "text-muted"}`} />
                </button>
                <div className="min-w-0">
                  <h3 className={`font-medium ${isDone ? "line-through opacity-70" : ""}`}>{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.detail}</p>
                  <Link to={step.to} className="mt-3 inline-flex text-sm font-semibold text-accent hover:underline">{copy.open}</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
