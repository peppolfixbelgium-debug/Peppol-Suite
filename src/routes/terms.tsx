import { createFileRoute } from "@tanstack/react-router";
import { usePrefs } from "@/lib/peppol/prefs";
import type { Lang } from "@/lib/peppol/i18n";

export const Route = createFileRoute("/terms")({ component: Terms });

const copy: Record<Lang, { title: string; paragraphs: string[] }> = {
  en: {
    title: "Terms of use",
    paragraphs: [
      "Peppol Suite generates UBL 2.1 / Peppol BIS 3.0 XML from invoice data that you provide or that we extract in your browser. It is a software tool, not a Peppol Access Point, certified sending service, accountant, or legal advisor. Peppol Suite does not transmit invoices over the Peppol network; delivery remains with the Access Point you choose.",
      "You remain responsible for the completeness and accuracy of every invoice, for choosing a certified Access Point, and for meeting the Belgian and EU invoicing rules that apply to your transactions.",
      "The anonymous trial currently allows three document units per month in the browser. Signed-in accounts use server-enforced plan allowances. The current Free allowance is five document units per month. Pro is €14.90/month or €149/year with 100 document units and 500 bulk units. Business is €44.90/month or €449/year with 1,000 document units and 10,000 bulk units. Bulk processing has separate plan entitlements. Live payment processing remains disabled until the applicable launch gates are satisfied.",
      "The service is provided as-is. We do not warrant that generated XML will be accepted by every Access Point or tax authority. Validation performed by Peppol Suite is a product check, not a legal, tax, accounting, or acceptance guarantee. Review the result before sending.",
      "These terms are an operational product draft pending final company identity, commercial terms, payment activation terms and professional legal review. Belgian law is intended to apply, subject to any mandatory rights that cannot lawfully be excluded or limited.",
      "Product draft last updated 18 September 2026."
    ]
  },
  fr: {
    title: "Conditions d’utilisation",
    paragraphs: [
      "Peppol Suite génère du XML UBL 2.1 / Peppol BIS 3.0 à partir des données de facture que vous fournissez ou que nous extrayons dans votre navigateur. Il s’agit d’un outil logiciel, pas d’un point d’accès Peppol, d’un service d’envoi certifié, d’un comptable ou d’un conseiller juridique. Peppol Suite ne transmet pas les factures sur le réseau Peppol ; la livraison reste assurée par le point d’accès que vous choisissez.",
      "Vous restez responsable de l’exhaustivité et de l’exactitude de chaque facture, du choix d’un point d’accès certifié et du respect des règles belges et européennes de facturation applicables à vos opérations.",
      "L’essai anonyme permet actuellement trois unités documentaires par mois dans le navigateur. Les comptes connectés utilisent les quotas appliqués côté serveur. L’offre gratuite actuelle comprend cinq unités documentaires par mois. Pro coûte 14,90 € par mois ou 149 € par an avec 100 unités documentaires et 500 unités en lot. Business coûte 44,90 € par mois ou 449 € par an avec 1 000 unités documentaires et 10 000 unités en lot. Le traitement par lot a ses propres droits. Les paiements en production restent désactivés jusqu’à la satisfaction des conditions de lancement applicables.",
      "Le service est fourni en l’état. Nous ne garantissons pas que le XML généré sera accepté par chaque point d’accès ou administration fiscale. La validation effectuée par Peppol Suite est un contrôle produit, et non une garantie juridique, fiscale, comptable ou d’acceptation. Vérifiez le résultat avant l’envoi.",
      "Ces conditions constituent un projet opérationnel en attente de l’identité définitive de la société, des conditions commerciales, des conditions d’activation des paiements et d’une revue juridique professionnelle. Le droit belge est destiné à s’appliquer, sous réserve des droits impératifs qui ne peuvent légalement être exclus ou limités.",
      "Projet de produit mis à jour le 18 septembre 2026."
    ]
  },
  nl: {
    title: "Gebruiksvoorwaarden",
    paragraphs: [
      "Peppol Suite genereert UBL 2.1 / Peppol BIS 3.0 XML op basis van factuurgegevens die u verstrekt of die we in uw browser uitlezen. Het is een softwaretool, geen Peppol Access Point, gecertificeerde verzenddienst, accountant of juridisch adviseur. Peppol Suite verstuurt geen facturen via het Peppol-netwerk; de levering blijft bij het Access Point dat u kiest.",
      "U blijft verantwoordelijk voor de volledigheid en juistheid van elke factuur, voor het kiezen van een gecertificeerd Access Point en voor het naleven van de Belgische en EU-factureringsregels die op uw transacties van toepassing zijn.",
      "De anonieme proefversie staat momenteel drie documenteenheden per maand toe in de browser. Aangemelde accounts gebruiken serverafgedwongen plantoelagen. Het huidige gratis plan omvat vijf documenteenheden per maand. Pro kost €14,90/maand of €149/jaar met 100 documenteenheden en 500 bulkeenheden. Business kost €44,90/maand of €449/jaar met 1.000 documenteenheden en 10.000 bulkeenheden. Bulkverwerking heeft aparte rechten. Live betalingsverwerking blijft uitgeschakeld totdat de toepasselijke lanceringsvoorwaarden zijn vervuld.",
      "De dienst wordt geleverd zoals hij is. We garanderen niet dat gegenereerde XML door elk Access Point of elke belastingdienst wordt aanvaard. Validatie door Peppol Suite is een productcontrole, geen juridische, fiscale, boekhoudkundige of acceptatiegarantie. Controleer het resultaat vóór verzending.",
      "Deze voorwaarden zijn een operationeel productontwerp in afwachting van de definitieve bedrijfsidentiteit, commerciële voorwaarden, voorwaarden voor betalingsactivering en professionele juridische beoordeling. Belgisch recht is bedoeld van toepassing te zijn, behoudens dwingende rechten die wettelijk niet kunnen worden uitgesloten of beperkt.",
      "Productontwerp laatst bijgewerkt op 18 september 2026."
    ]
  }
};

function Terms() {
  const lang = usePrefs((s) => s.lang);
  const content = copy[lang];
  const headings = lang === "fr" ? ["Objet du service","Vos responsabilités","Unités et tarifs","Limites de garantie","Droit applicable","Mise à jour"] : lang === "nl" ? ["Doel van de dienst","Uw verantwoordelijkheden","Eenheden en prijzen","Garantiegrenzen","Toepasselijk recht","Bijgewerkt"] : ["What the service does","Your responsibilities","Units and pricing","Warranty limits","Applicable law","Last updated"];
  const identityNote = lang === "fr" ? "L’identité juridique de l’exploitant, son numéro d’entreprise/TVA, son adresse et son e-mail de contact seront publiés ici avant l’ouverture des offres payantes. Aucun paiement n’est prélevé sous ce projet." : lang === "nl" ? "De juridische identiteit van de exploitant, het ondernemings-/btw-nummer, het adres en het contact-e-mailadres worden hier gepubliceerd vóór betaalde plannen openen. Onder dit ontwerp wordt geen betaling geïnd." : "The operator’s legal identity, enterprise/VAT number, registered address and contact email will be published here before paid plans open. No payment is taken under this draft.";
  return <main className="mx-auto w-full max-w-3xl min-w-0 px-4 py-12"><h1 className="font-display text-4xl tracking-tight">{content.title}</h1><section className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-5" aria-label="Legal identity"><h2 className="font-semibold">{lang==="fr"?"Identité juridique — publiée avant le lancement payant":lang==="nl"?"Juridische identiteit — gepubliceerd vóór betaalde lancering":"Legal identity — published before paid launch"}</h2><p className="mt-3 text-sm leading-relaxed text-muted">{identityNote}</p></section><div className="mt-8 space-y-6">{content.paragraphs.map((paragraph,i) => <section key={paragraph}><h2 className="font-display text-xl">{i+1}. {headings[i] ?? ""}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{paragraph}</p></section>)}</div></main>;
}
