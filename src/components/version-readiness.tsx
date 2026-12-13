import { CalendarClock, ExternalLink } from "lucide-react";
import type { Lang } from "@/lib/peppol/i18n";

/**
 * Official OpenPeppol version wording (checked 13 Dec 2026 against
 * docs.peppol.eu release notes):
 * - In force: Peppol BIS Billing 3.0 release 3.0.21, hotfix 3.0.22
 *   mandatory from 14 Dec 2026.
 * - Next: version 3.1.0, published 23 Nov 2026, mandatory to use from
 *   22 Feb 2027. PEPPOL-COMMON-R043 (Belgian 0208) is fatal there;
 *   PEPPOL-COMMON-R062 (Belgian VAT) is a warning that becomes fatal in
 *   the May 2027 release.
 * - 3.0.1 is an old hotfix (2018/2019), not the upcoming release.
 */
export const PEPPOL_310_RELEASE_NOTES_URL =
  "https://docs.peppol.eu/poacc/billing/3.0/2026-Q4/release-notes/";

const copy = {
  en: {
    kicker: "Rule version",
    title: "Ready for Peppol BIS Billing 3.1.0",
    body: "Checks here already warn on the Belgian rules in version 3.1.0 (published 23 November 2026, mandatory from 22 February 2027): R043 makes a Belgian enterprise number (scheme 0208) fatal unless it starts with 0 or 1 and passes modulo 97, and the new R062 Belgian VAT check is a warning now that becomes fatal in May 2027. The release in force today is 3.0.21 with hotfix 3.0.22 — the upcoming release is 3.1.0, not 3.0.1.",
    now: "Now · 3.0.21 + hotfix 3.0.22",
    next: "22 Feb 2027 · 3.1.0 mandatory",
    later: "May 2027 · R062 becomes fatal",
    source: "Official OpenPeppol 3.1.0 release notes",
  },
  fr: {
    kicker: "Version des règles",
    title: "Prêt pour Peppol BIS Billing 3.1.0",
    body: "Les contrôles ici avertissent déjà sur les règles belges de la version 3.1.0 (publiée le 23 novembre 2026, obligatoire dès le 22 février 2027) : R043 rend fatal un numéro d’entreprise belge (schéma 0208) qui ne commence pas par 0 ou 1 ou qui échoue au modulo 97, et le nouveau contrôle R062 du numéro de TVA belge est un avertissement qui deviendra fatal en mai 2027. La version en vigueur aujourd’hui est la 3.0.21 avec le correctif 3.0.22 — la prochaine version est la 3.1.0, pas la 3.0.1.",
    now: "Aujourd’hui · 3.0.21 + correctif 3.0.22",
    next: "22 févr. 2027 · 3.1.0 obligatoire",
    later: "Mai 2027 · R062 devient fatal",
    source: "Notes officielles OpenPeppol 3.1.0",
  },
  nl: {
    kicker: "Regelversie",
    title: "Klaar voor Peppol BIS Billing 3.1.0",
    body: "De controles hier waarschuwen al voor de Belgische regels in versie 3.1.0 (gepubliceerd op 23 november 2026, verplicht vanaf 22 februari 2027): R043 maakt een Belgisch ondernemingsnummer (schema 0208) fataal als het niet met 0 of 1 begint of de modulo-97-controle niet doorstaat, en de nieuwe R062-controle van het Belgische btw-nummer is nu een waarschuwing die in mei 2027 fataal wordt. De versie die vandaag geldt is 3.0.21 met hotfix 3.0.22 — de volgende versie is 3.1.0, niet 3.0.1.",
    now: "Nu · 3.0.21 + hotfix 3.0.22",
    next: "22 feb 2027 · 3.1.0 verplicht",
    later: "Mei 2027 · R062 wordt fataal",
    source: "Officiële OpenPeppol 3.1.0-release notes",
  },
} as const;

export function VersionReadiness({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const c = copy[lang];
  return (
    <section
      aria-label={c.title}
      className={`rounded-2xl border border-border bg-surface ${compact ? "mt-6 p-4" : "mb-6 p-5"}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <CalendarClock className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{c.kicker}</p>
          <h2 className="mt-1 font-display text-xl tracking-tight">{c.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            <span className="rounded-full border border-border px-3 py-1">{c.now}</span>
            <span className="rounded-full border border-accent/50 bg-accent-soft px-3 py-1 text-accent">{c.next}</span>
            <span className="rounded-full border border-border px-3 py-1">{c.later}</span>
          </div>
          <a
            href={PEPPOL_310_RELEASE_NOTES_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            {c.source}
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
