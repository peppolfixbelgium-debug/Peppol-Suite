import { BadgeCheck, ExternalLink } from "lucide-react";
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
 * User copy stays simple: highlight that Peppol Suite is ready for
 * 3.1.0, with the dates that matter. (3.0.1 is an old 2018/2019
 * hotfix, not the upcoming release — no need to mention it to users.)
 */
export const PEPPOL_310_RELEASE_NOTES_URL =
  "https://docs.peppol.eu/poacc/billing/3.0/2026-Q4/release-notes/";

const copy = {
  en: {
    badge: "Ready for Peppol BIS Billing 3.1.0",
    body: "Version 3.1.0 becomes mandatory on 22 February 2027. Checks here already cover its Belgian rules: R043 (enterprise number, scheme 0208) and the new R062 Belgian VAT check — a warning now, fatal in May 2027.",
    now: "Now · 3.0.21 + hotfix 3.0.22",
    next: "22 Feb 2027 · 3.1.0 mandatory",
    later: "May 2027 · R062 becomes fatal",
    greek: "Greek VAT (EL): known 3.1.0 conflict — BR-CO-09 rejects EL while GR-R-003 still requires it. Leave EL records unchanged; do not rewrite them to GR while OpenPeppol’s correction is pending.",
    source: "Official OpenPeppol 3.1.0 release notes",
  },
  fr: {
    badge: "Prêt pour Peppol BIS Billing 3.1.0",
    body: "La version 3.1.0 devient obligatoire le 22 février 2027. Les contrôles ici couvrent déjà ses règles belges : R043 (numéro d’entreprise, schéma 0208) et le nouveau contrôle R062 du numéro de TVA belge — un avertissement aujourd’hui, fatal en mai 2027.",
    now: "Aujourd’hui · 3.0.21 + correctif 3.0.22",
    next: "22 févr. 2027 · 3.1.0 obligatoire",
    later: "Mai 2027 · R062 devient fatal",
    greek: "TVA grecque (EL) : conflit connu dans la 3.1.0 — BR-CO-09 rejette EL alors que GR-R-003 l’exige toujours. Laissez les numéros EL inchangés ; ne les réécrivez pas en GR tant que la correction OpenPeppol est en attente.",
    source: "Notes officielles OpenPeppol 3.1.0",
  },
  nl: {
    badge: "Klaar voor Peppol BIS Billing 3.1.0",
    body: "Versie 3.1.0 wordt verplicht op 22 februari 2027. De controles hier dekken de Belgische regels al: R043 (ondernemingsnummer, schema 0208) en de nieuwe R062-controle van het Belgische btw-nummer — nu een waarschuwing, fataal in mei 2027.",
    now: "Nu · 3.0.21 + hotfix 3.0.22",
    next: "22 feb 2027 · 3.1.0 verplicht",
    later: "Mei 2027 · R062 wordt fataal",
    greek: "Griekse btw (EL): bekend conflict in 3.1.0 — BR-CO-09 weigert EL terwijl GR-R-003 het nog vereist. Laat EL-nummers ongewijzigd; herschrijf ze niet naar GR zolang de OpenPeppol-correctie uitstaat.",
    source: "Officiële OpenPeppol 3.1.0-release notes",
  },
} as const;

export function VersionReadiness({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const c = copy[lang];
  return (
    <section
      aria-label={c.badge}
      className={`rounded-2xl border border-accent/40 bg-accent-soft/40 ${compact ? "mt-6 p-4" : "mb-6 p-5"}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg">
          <BadgeCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl tracking-tight">{c.badge}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.greek}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            <span className="rounded-full border border-border bg-surface px-3 py-1">{c.now}</span>
            <span className="rounded-full border border-accent/50 bg-accent-soft px-3 py-1 font-semibold text-accent">{c.next}</span>
            <span className="rounded-full border border-border bg-surface px-3 py-1">{c.later}</span>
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
