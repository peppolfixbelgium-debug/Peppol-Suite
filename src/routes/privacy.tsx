import { createFileRoute } from "@tanstack/react-router";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/privacy")({ component: Privacy });

const cards = [
  {
    id: "documents",
    title: "Documents and trial usage",
    body: "PDF invoices are processed in your browser with PDF.js for the current single-file and bulk conversion flows. The current implementation does not send uploaded PDFs to our servers for parsing, and it does not store uploaded PDFs or generated XML bodies in the account database. Anonymous trial usage is tracked locally in your browser using localStorage.",
  },
  {
    id: "account",
    title: "Signed-in account data",
    body: "A signed-in account can contain your email, name, authentication provider/account identifier, hashed session/authentication tokens, quota usage and conversion-history metadata such as invoice number, supplier/customer names, totals, currency, status, issue count and creation time. Production session cookies are HttpOnly, SameSite=Lax and Secure.",
  },
  {
    id: "providers",
    title: "Providers and infrastructure",
    body: "Current sign-in options are Google and email/password. The production application is hosted on Vercel and uses Neon PostgreSQL for signed-in account, quota and conversion-history data. Live payment processing is not currently enabled. Microsoft and itsme® are planned options, not current processing partners.",
  },
  {
    id: "storage",
    title: "Cookies and browser storage",
    body: "Signed-in sessions use authentication cookies. Anonymous trial usage uses localStorage. The exact cookie inventory, consent requirements and any non-essential storage behavior remain subject to final privacy review.",
  },
  {
    id: "controls",
    title: "Your current controls",
    body: "Signed-in users can export the conversion-history metadata shown in the dashboard as CSV and can delete their saved conversion-history metadata. These controls do not delete the account or authentication records. Anonymous local quota can be cleared by clearing site data. PDFs and generated XML bodies are not included because they are not stored in the account database.",
  },
];

function Privacy() {
  const lang = usePrefs((s) => s.lang);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Privacy</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{t(lang, "privacy_title")}</h1>
        <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
          A concise view of how the current product handles documents, account data and browser storage.
        </p>
      </header>

      <section className="mt-8 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="privacy-glance">
        <h2 id="privacy-glance" className="text-lg font-semibold text-foreground">At a glance</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/70 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground">PDF processing</p>
            <p className="mt-1 text-sm leading-6 text-muted">Browser-side for current conversion flows.</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground">Stored documents</p>
            <p className="mt-1 text-sm leading-6 text-muted">Uploaded PDFs and generated XML bodies are not stored.</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground">Payments</p>
            <p className="mt-1 text-sm leading-6 text-muted">Live payment processing is currently disabled.</p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label="Privacy details">
        {cards.map((card) => (
          <article key={card.id} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">{card.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{card.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="privacy-legal">
        <h2 id="privacy-legal" className="text-lg font-semibold text-foreground">Legal completion before launch</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          This page records the current technical product state; it is not a substitute for the final legal privacy notice.
          Before launch, the controller and contact details, purposes and legal bases, retention periods, data-subject rights
          and request process, international transfers, processors/subprocessors, cookie requirements and other applicable
          Belgian/EU obligations must be confirmed and professionally reviewed. No unsupported legal terms or retention
          periods are inferred here.
        </p>
      </section>
    </main>
  );
}
