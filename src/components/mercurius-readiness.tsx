import { AlertTriangle, ExternalLink } from "lucide-react";
import type { Lang } from "@/lib/peppol/i18n";

/**
 * Mercurius transition warning (checked 17 Dec 2026):
 * - FPS BOSA announced the current Mercurius service, which receives
 *   e-invoices for many Belgian public authorities, stops in
 *   December 2026 and moves to a new platform.
 * - Suppliers address the authority's own Peppol ID, so the switch is
 *   invisible as long as that ID is still registered when sending.
 * - Action: before the first 2027 invoice to each public customer,
 *   re-check that customer's Peppol ID registration (0208: followed
 *   by its enterprise number) in the Peppol directory / via the
 *   Access Point. Peppol Suite validates ID format here; it does not
 *   look up live registration and does not transmit invoices.
 */
export const MERCURIUS_SOURCE_URL =
  "https://ordogrid.com/en/news/invoicing-what-changes-on-1-january-2027";

const copy = {
  en: {
    badge: "Mercurius moves after December 2026 — re-check public customers",
    body: "The current Mercurius service, which receives e-invoices for many Belgian public authorities, stops in December 2026 and moves to a new platform. You send to the authority’s own Peppol ID, so the switch stays invisible — as long as that ID is registered when you send.",
    actionTitle: "Before your first 2027 invoice to each public customer",
    action: "Re-check that customer’s Peppol ID registration — 0208: followed by its enterprise number — in the Peppol directory or through your Access Point. Do this per public customer, not once for all of them.",
    honest: "Honest status: Peppol Suite checks the format of the IDs in your invoice here. It does not look up live Peppol registration and does not transmit invoices, so this re-check happens in the directory / with your Access Point.",
    chips: ["Dec 2026 · current Mercurius stops", "New platform takes over", "First 2027 invoice · re-check each public Peppol ID"],
    source: "Source: invoicing changes on 1 January 2027 (checked 17 Dec 2026)",
  },
  fr: {
    badge: "Mercurius déménage après décembre 2026 — revérifiez vos clients publics",
    body: "Le service Mercurius actuel, qui reçoit les factures électroniques pour de nombreuses autorités publiques belges, s’arrête en décembre 2026 et passe à une nouvelle plateforme. Vous envoyez vers l’identifiant Peppol propre de l’autorité : le changement reste invisible, tant que cet identifiant est enregistré au moment de l’envoi.",
    actionTitle: "Avant votre première facture 2027 à chaque client public",
    action: "Revérifiez l’enregistrement de l’identifiant Peppol de ce client — 0208: suivi de son numéro d’entreprise — dans l’annuaire Peppol ou via votre point d’accès. Faites-le pour chaque client public, pas une seule fois pour tous.",
    honest: "Statut honnête : Peppol Suite contrôle ici le format des identifiants de votre facture. Il ne consulte pas l’enregistrement Peppol en direct et ne transmet pas les factures ; cette revérification se fait dans l’annuaire ou auprès de votre point d’accès.",
    chips: ["Déc. 2026 · Mercurius actuel s’arrête", "Nouvelle plateforme", "Première facture 2027 · revérifiez chaque identifiant public"],
    source: "Source : changements de facturation au 1er janvier 2027 (vérifié le 17 déc. 2026)",
  },
  nl: {
    badge: "Mercurius verhuist na december 2026 — controleer publieke klanten opnieuw",
    body: "De huidige Mercurius-dienst, die e-facturen ontvangt voor veel Belgische overheden, stopt in december 2026 en verhuist naar een nieuw platform. U verstuurt naar het eigen Peppol-ID van de overheid, dus de overstap blijft onzichtbaar — zolang dat ID geregistreerd is wanneer u verstuurt.",
    actionTitle: "Vóór uw eerste factuur van 2027 aan elke publieke klant",
    action: "Controleer de registratie van het Peppol-ID van die klant opnieuw — 0208: gevolgd door het ondernemingsnummer — in de Peppol-directory of via uw Access Point. Doe dit per publieke klant, niet één keer voor allemaal.",
    honest: "Eerlijke status: Peppol Suite controleert hier het formaat van de ID’s in uw factuur. Het raadpleegt geen live Peppol-registratie en verzendt geen facturen; deze hercontrole gebeurt in de directory of bij uw Access Point.",
    chips: ["Dec 2026 · huidige Mercurius stopt", "Nieuw platform neemt over", "Eerste factuur 2027 · controleer elk publiek Peppol-ID opnieuw"],
    source: "Bron: facturatiewijzigingen op 1 januari 2027 (gecontroleerd 17 dec 2026)",
  },
} as const;

export function MercuriusReadiness({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <section id="mercurius-2026" aria-label={c.badge} className="mb-6 scroll-mt-24 rounded-2xl border border-accent/40 bg-accent-soft/40 p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl tracking-tight">{c.badge}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
          <div className="mt-4 rounded-xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold">{c.actionTitle}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.action}</p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">{c.honest}</p>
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
            href={MERCURIUS_SOURCE_URL}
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
