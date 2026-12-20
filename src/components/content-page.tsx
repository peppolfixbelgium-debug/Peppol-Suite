import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { CONTENT_PAGES } from "@/lib/content-copy";
import { t, type Lang, type MsgKey } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";

// Shared layout for the public content pages (about, contact, use cases,
// compare, changelog). Copy lives in src/lib/content-copy.ts; the same
// English sections are prerendered for crawlers via scripts/seo-pages.mjs.
export function ContentPage({ page }: { page: string }) {
  const lang = usePrefs((s) => s.lang);
  const copy = CONTENT_PAGES[page][lang];
  return (
    <main className="mx-auto w-full max-w-3xl min-w-0 px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{copy.kicker}</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{copy.title}</h1>
      <p className="mt-4 text-base leading-7 text-muted sm:text-lg">{copy.intro}</p>
      {copy.sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="font-display text-2xl tracking-tight">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-3 text-sm leading-6 text-muted sm:text-base sm:leading-7">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      <div className="mt-10 flex flex-wrap gap-2">
        <Link
          to="/converter"
          className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-fg"
        >
          {t(lang, "hero_cta")}
        </Link>
        <Link
          to="/validate"
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium"
        >
          {t(lang, "hero_validate")}
        </Link>
        <Link
          to="/pricing"
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium"
        >
          {t(lang, "nav_pricing")}
        </Link>
      </div>
    </main>
  );
}

// French/Dutch landing pages (/fr, /nl): set the interface language to the
// page language and present the same hero, how-it-works, pricing and FAQ
// the prerendered HTML carries for search and AI crawlers.
export function LocaleLanding({ lang: pageLang }: { lang: Lang }) {
  const setLang = usePrefs((s) => s.setLang);
  // setLang persists to localStorage, so the shell hydrate (parent effect,
  // runs after this child effect) keeps this page's language.
  useEffect(() => {
    setLang(pageLang);
  }, [pageLang, setLang]);
  const lang = pageLang;
  const pricing =
    lang === "fr"
      ? "Connectez-vous pour cinq conversions gratuites/mois. Pas de carte pour l'offre gratuite. Pro : 14,90 €/mois ou 149 €/an. Business : 44,90 €/mois ou 449 €/an. Les paiements ne sont pas encore activés — aucun paiement ne sera prélevé aujourd'hui."
      : "Meld u aan voor vijf gratis conversies/maand. Geen kaart voor de gratis laag. Pro: €14,90/maand of €149/jaar. Business: €44,90/maand of €449/jaar. Betalingen zijn nog niet ingeschakeld — er wordt vandaag geen betaling geïnd.";
  return (
    <main className="mx-auto w-full max-w-3xl min-w-0 px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{t(lang, "hero_kicker")}</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{t(lang, "hero_title")}</h1>
      <p className="mt-4 text-base leading-7 text-muted sm:text-lg">{t(lang, "hero_sub")}</p>
      <p className="mt-3 text-sm text-muted">{t(lang, "privacy_chip")}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          to="/converter"
          className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-fg"
        >
          {t(lang, "hero_cta")}
        </Link>
        <Link
          to="/validate"
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium"
        >
          {t(lang, "hero_validate")}
        </Link>
        <Link
          to="/pricing"
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium"
        >
          {t(lang, "nav_pricing")}
        </Link>
      </div>
      <section className="mt-10">
        <h2 className="font-display text-2xl tracking-tight">{t(lang, "honest_title")}</h2>
        <p className="mt-3 text-sm leading-6 text-muted sm:text-base sm:leading-7">{t(lang, "honest_is")}</p>
        <p className="mt-3 text-sm leading-6 text-muted sm:text-base sm:leading-7">{t(lang, "honest_isnot")}</p>
      </section>
      <section className="mt-8">
        <h2 className="font-display text-2xl tracking-tight">{t(lang, "how_title")}</h2>
        {(["how_1", "how_2", "how_3"] as const).map((key) => (
          <div key={key} className="mt-4">
            <h3 className="font-medium">{t(lang, `${key}_t` as MsgKey)}</h3>
            <p className="mt-1 text-sm leading-6 text-muted sm:text-base sm:leading-7">{t(lang, key)}</p>
          </div>
        ))}
      </section>
      <section className="mt-8">
        <h2 className="font-display text-2xl tracking-tight">{t(lang, "pricing_title")}</h2>
        <p className="mt-3 text-sm leading-6 text-muted sm:text-base sm:leading-7">{pricing}</p>
      </section>
      <section className="mt-8">
        <h2 className="font-display text-2xl tracking-tight">{t(lang, "faq_title")}</h2>
        {([1, 2, 3, 4] as const).map((n) => (
          <div key={n} className="mt-4">
            <h3 className="font-medium">{t(lang, `faq_${n}_q` as MsgKey)}</h3>
            <p className="mt-1 text-sm leading-6 text-muted sm:text-base sm:leading-7">
              {t(lang, `faq_${n}_a` as MsgKey)}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
