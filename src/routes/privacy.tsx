import { createFileRoute } from "@tanstack/react-router";
import { privacyText } from "@/lib/peppol/privacy-copy";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/privacy")({ component: Privacy });

function Privacy() {
  const lang = usePrefs((s) => s.lang);
  const copy = privacyText(lang);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{copy.title}</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{copy.title}</h1>
        <p className="mt-4 text-base leading-7 text-muted sm:text-lg">{copy.intro}</p>
      </header>

      <section className="mt-8 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="privacy-glance">
        <h2 id="privacy-glance" className="text-lg font-semibold text-foreground">{copy.glance}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/70 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground">{copy.pdf}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{copy.pdfBody}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground">{copy.stored}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{copy.storedBody}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground">{copy.payments}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{copy.paymentsBody}</p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label={copy.details}>
        {copy.cards.map((card) => (
          <article key={card.title} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">{card.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{card.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="privacy-legal">
        <h2 id="privacy-legal" className="text-lg font-semibold text-foreground">{copy.legalTitle}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{copy.legalBody}</p>
      </section>
    </main>
  );
}
