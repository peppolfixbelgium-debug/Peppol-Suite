import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { usePrefs } from "@/lib/peppol/prefs";

export function AppErrorComponent({ error }: ErrorComponentProps) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <main
      className={
        "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center " +
        "bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50"
      }
    >
      <span className="text-red-500" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={2} />
      </span>
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400">
        {message || "An unexpected error occurred. Try reloading the page."}
      </p>
    </main>
  );
}

const notFoundCopy = {
  en: { title: "Page not found", body: "This page does not exist or has moved. Convert an invoice, validate XML, or return home.", convert: "Convert invoice", validate: "Validate XML", home: "Home" },
  fr: { title: "Page introuvable", body: "Cette page n’existe pas ou a été déplacée. Convertissez une facture, validez du XML ou revenez à l’accueil.", convert: "Convertir une facture", validate: "Valider du XML", home: "Accueil" },
  nl: { title: "Pagina niet gevonden", body: "Deze pagina bestaat niet of is verplaatst. Converteer een factuur, valideer XML of ga naar home.", convert: "Factuur converteren", validate: "XML valideren", home: "Home" },
} as const;

export function AppNotFoundComponent() {
  const lang = usePrefs((s) => s.lang);
  const copy = notFoundCopy[lang];
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">404</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight">{copy.title}</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted">{copy.body}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <a className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-fg" href="/converter">{copy.convert}</a>
        <a className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium" href="/validate">{copy.validate}</a>
        <a className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium" href="/">{copy.home}</a>
      </div>
    </main>
  );
}
