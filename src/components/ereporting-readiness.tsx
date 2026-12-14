import { ArrowDownToLine, ArrowUpFromLine, CalendarClock, ExternalLink, Landmark } from "lucide-react";
import type { Lang } from "@/lib/peppol/i18n";

/**
 * Belgian Peppol e-reporting readiness (checked 14 Dec 2026):
 * - Chamber adopted the law on 3 Dec 2026; royal assent/publication and
 *   the Royal Decree (exact dataset, deadlines, transmission details)
 *   are still to follow.
 * - From 1 Jan 2028, domestic B2B invoice data is reported to the VAT
 *   administration via Peppol, near real time, within at most five
 *   calendar days. Both sides report: the supplier for invoices sent,
 *   the customer for invoices received (dual reporting).
 * - Peppol Suite is not a certified Access Point and does not transmit
 *   or report today. Readiness here means: the structured invoice data
 *   it prepares and validates (sent and received) is the data that will
 *   need reporting, so clean BIS data now is the preparation.
 */
export const EREPORTING_SOURCE_URL =
  "https://www.deloitte.com/be/en/services/tax/blogs/belgium-adopts-near-real-time-e-reporting-as-from-1-january-2028.html";

const copy = {
  en: {
    badge: "Getting ready for Belgian e-reporting · 1 January 2028",
    body: "Belgium adopted e-reporting on 3 December 2026. From 2028, domestic B2B invoice data goes to the VAT administration via Peppol, near real time — and both sides report. The exact dataset and deadlines will be set by Royal Decree, still to come.",
    splitTitle: "Two sides, two reports",
    sentTitle: "Invoices you send",
    sentBody: "As supplier, you report the data of each structured invoice you issue, when it is issued.",
    receivedTitle: "Invoices you receive",
    receivedBody: "As customer, you report the data of each structured invoice you receive, within five calendar days at most. Received invoices need a reporting path too — validating them here is the first step.",
    dataTitle: "Data that will matter",
    data: ["Invoice number & date", "Supplier & customer VAT numbers", "Lines: description & quantity", "Taxable amounts, VAT rates & VAT due", "References to earlier invoices"],
    honest: "Honest status: Peppol Suite prepares and validates this structured data today — sent and received. It is not a certified Access Point and does not transmit or report to the administration yet; that step runs through an Access Point once the Royal Decree lands.",
    chips: ["3 Dec 2026 · law adopted", "Royal Decree · dataset & deadlines pending", "1 Jan 2028 · e-reporting starts"],
    source: "Source: Deloitte Belgium tax alert, December 2026",
  },
  fr: {
    badge: "Préparation à l’e-reporting belge · 1er janvier 2028",
    body: "La Belgique a adopté l’e-reporting le 3 décembre 2026. Dès 2028, les données des factures B2B domestiques iront à l’administration de la TVA via Peppol, en quasi temps réel — et les deux parties déclarent. Le jeu de données exact et les délais seront fixés par arrêté royal, encore à venir.",
    splitTitle: "Deux parties, deux déclarations",
    sentTitle: "Factures que vous envoyez",
    sentBody: "Comme fournisseur, vous déclarez les données de chaque facture structurée émise, au moment de son émission.",
    receivedTitle: "Factures que vous recevez",
    receivedBody: "Comme client, vous déclarez les données de chaque facture structurée reçue, dans un délai maximal de cinq jours calendrier. Les factures reçues auront donc aussi besoin d’un parcours de déclaration — les valider ici est la première étape.",
    dataTitle: "Données qui compteront",
    data: ["Numéro et date de facture", "Numéros de TVA fournisseur et client", "Lignes : description et quantité", "Bases imposables, taux et TVA due", "Références aux factures antérieures"],
    honest: "Statut honnête : Peppol Suite prépare et valide ces données structurées aujourd’hui — envoyées et reçues. Ce n’est pas un point d’accès certifié et il ne transmet ni ne déclare encore à l’administration ; cette étape passera par un point d’accès une fois l’arrêté royal publié.",
    chips: ["3 déc. 2026 · loi adoptée", "Arrêté royal · données et délais en attente", "1er janv. 2028 · début de l’e-reporting"],
    source: "Source : alerte fiscale Deloitte Belgique, décembre 2026",
  },
  nl: {
    badge: "Klaarstomen voor Belgische e-reporting · 1 januari 2028",
    body: "België nam e-reporting aan op 3 december 2026. Vanaf 2028 gaan binnenlandse B2B-factuurgegevens via Peppol naar de btw-administratie, bijna in realtime — en beide partijen rapporteren. De exacte dataset en termijnen worden bij koninklijk besluit vastgelegd, dat nog moet volgen.",
    splitTitle: "Twee partijen, twee rapporteringen",
    sentTitle: "Facturen die u verstuurt",
    sentBody: "Als leverancier rapporteert u de gegevens van elke gestructureerde factuur die u uitreikt, op het moment van uitreiking.",
    receivedTitle: "Facturen die u ontvangt",
    receivedBody: "Als klant rapporteert u de gegevens van elke gestructureerde factuur die u ontvangt, binnen maximaal vijf kalenderdagen. Ontvangen facturen hebben dus ook een rapporteringspad nodig — ze hier valideren is de eerste stap.",
    dataTitle: "Gegevens die zullen tellen",
    data: ["Factuurnummer en -datum", "Btw-nummers leverancier en klant", "Lijnen: omschrijving en hoeveelheid", "Belastbare bedragen, btw-tarieven en verschuldigde btw", "Verwijzingen naar eerdere facturen"],
    honest: "Eerlijke status: Peppol Suite bereidt deze gestructureerde gegevens vandaag voor en valideert ze — verzonden en ontvangen. Het is geen gecertificeerd Access Point en verzendt of rapporteert nog niet aan de administratie; die stap loopt via een Access Point zodra het koninklijk besluit er is.",
    chips: ["3 dec 2026 · wet aangenomen", "Koninklijk besluit · dataset en termijnen in afwachting", "1 jan 2028 · e-reporting start"],
    source: "Bron: Deloitte Belgium tax alert, december 2026",
  },
} as const;

export function EreportingReadiness({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <section id="ereporting-2028" aria-label={c.badge} className="mb-6 scroll-mt-24 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <Landmark className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl tracking-tight">{c.badge}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
          <p className="mt-4 text-sm font-semibold">{c.splitTitle}</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ArrowUpFromLine className="size-4 text-accent" aria-hidden="true" />
                {c.sentTitle}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.sentBody}</p>
            </div>
            <div className="rounded-xl border border-accent/40 bg-accent-soft/40 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ArrowDownToLine className="size-4 text-accent" aria-hidden="true" />
                {c.receivedTitle}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.receivedBody}</p>
            </div>
          </div>
          <p className="mt-4 text-sm font-semibold">{c.dataTitle}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
            {c.data.map((item) => (
              <span key={item} className="rounded-full border border-border bg-surface px-3 py-1">{item}</span>
            ))}
          </div>
          <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-muted">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
            <span>{c.honest}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            {c.chips.map((chip, index) => (
              <span
                key={chip}
                className={`rounded-full border px-3 py-1 ${index === c.chips.length - 1 ? "border-accent/50 bg-accent-soft font-semibold text-accent" : "border-border bg-surface"}`}
              >
                {chip}
              </span>
            ))}
          </div>
          <a
            href={EREPORTING_SOURCE_URL}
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
