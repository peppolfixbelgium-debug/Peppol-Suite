import type { Lang } from "./i18n";

type PrivacyCopy = {
  title: string;
  intro: string;
  glance: string;
  pdf: string;
  pdfBody: string;
  stored: string;
  storedBody: string;
  payments: string;
  paymentsBody: string;
  details: string;
  legalTitle: string;
  legalBody: string;
  cards: Array<{ title: string; body: string }>;
};

const copy: Record<Lang, PrivacyCopy> = {
  en: {
    title: "Privacy",
    intro: "How the current product handles documents, account data and browser storage.",
    glance: "At a glance",
    pdf: "PDF processing",
    pdfBody: "Processed in your browser for current conversion flows.",
    stored: "Stored documents",
    storedBody: "Uploaded PDFs and generated XML bodies are not stored.",
    payments: "Payments",
    paymentsBody: "Live payment processing is currently disabled.",
    details: "Privacy details",
    legalTitle: "Legal completion before launch",
    legalBody: "This page records the current technical product state; it is not the final legal privacy notice. Before launch, the controller and contact details, purposes and legal bases, retention periods, data-subject rights and request process, international transfers, processors/subprocessors, cookie requirements and other applicable Belgian/EU obligations must be confirmed and professionally reviewed. No unsupported legal terms or retention periods are inferred here.",
    cards: [
      { title: "Documents and trial usage", body: "PDF invoices are processed in your browser with PDF.js for single-file and bulk conversion. Uploaded PDFs are not sent to our servers for parsing and uploaded PDFs or generated XML bodies are not stored in the account database. Anonymous trial usage is tracked locally with localStorage." },
      { title: "Signed-in account data", body: "A signed-in account can contain your email, name, authentication provider/account identifier, hashed session/authentication tokens, quota usage and conversion-history metadata such as invoice number, supplier/customer names, totals, currency, status, issue count and creation time. Production session cookies are HttpOnly, SameSite=Lax and Secure." },
      { title: "Providers and infrastructure", body: "Current sign-in options are Google and email/password. The production app is hosted on Vercel and uses Neon PostgreSQL for signed-in account, quota and conversion-history data. Live payment processing is disabled. Microsoft and itsme® are planned options, not current processing partners." },
      { title: "Cookies and browser storage", body: "Signed-in sessions use authentication cookies; anonymous trial usage uses localStorage. The accountant workspace client list is stored only in this browser/device; clearing site data or changing browser/device may remove it. The exact cookie inventory, consent requirements and any non-essential storage behavior remain subject to final privacy review." },
      { title: "Your current controls", body: "Signed-in users can export dashboard conversion-history metadata as CSV and delete saved conversion-history metadata. These controls do not delete account or authentication records. Anonymous local quota can be cleared by clearing site data. PDFs and generated XML bodies are not included because they are not stored in the account database." },
    ],
  },
  fr: {
    title: "Confidentialité",
    intro: "Comment le produit actuel traite les documents, les données du compte et le stockage du navigateur.",
    glance: "En bref",
    pdf: "Traitement des PDF",
    pdfBody: "Dans le navigateur pour les parcours de conversion actuels.",
    stored: "Documents stockés",
    storedBody: "Les PDF importés et les contenus XML générés ne sont pas stockés.",
    payments: "Paiements",
    paymentsBody: "Les paiements en production sont actuellement désactivés.",
    details: "Détails de confidentialité",
    legalTitle: "Finalisation juridique avant lancement",
    legalBody: "Cette page décrit l'état technique actuel du produit ; elle ne remplace pas la notice de confidentialité juridique finale. Avant le lancement, les coordonnées du responsable, les finalités et bases juridiques, les durées de conservation, les droits des personnes et leur procédure d'exercice, les transferts internationaux, les sous-traitants, les exigences relatives aux cookies et les autres obligations belges/européennes applicables doivent être confirmés et faire l'objet d'une revue professionnelle. Aucun terme juridique ni aucune durée de conservation non vérifiée n'est déduit ici.",
    cards: [
      { title: "Documents et utilisation d'essai", body: "Les factures PDF sont traitées dans votre navigateur avec PDF.js pour les conversions individuelles et par lot. Les PDF importés ne sont pas envoyés à nos serveurs pour analyse et les PDF importés ou contenus XML générés ne sont pas stockés dans la base du compte. L'essai anonyme est suivi localement avec localStorage." },
      { title: "Données du compte connecté", body: "Un compte connecté peut contenir votre e-mail, votre nom, l'identifiant du fournisseur/compte d'authentification, des jetons de session/authentification hachés, l'utilisation du quota et les métadonnées de l'historique de conversion. Les cookies de session de production sont HttpOnly, SameSite=Lax et Secure." },
      { title: "Fournisseurs et infrastructure", body: "Les options de connexion actuelles sont Google et e-mail/mot de passe. L'application est hébergée sur Vercel et utilise Neon PostgreSQL pour les données de compte, de quota et d'historique. Les paiements en production sont désactivés. Microsoft et itsme® sont des options prévues, pas des partenaires actuels." },
      { title: "Cookies et stockage du navigateur", body: "Les sessions connectées utilisent des cookies d'authentification ; l'essai anonyme utilise localStorage. L'inventaire exact des cookies, les exigences de consentement et tout stockage non essentiel restent soumis à la revue finale." },
      { title: "Vos contrôles actuels", body: "Les utilisateurs connectés peuvent exporter en CSV les métadonnées d'historique affichées dans le tableau de bord et supprimer leurs métadonnées d'historique enregistrées. Ces contrôles ne suppriment pas le compte ni les données d'authentification. Le quota local anonyme peut être effacé en supprimant les données du site." },
    ],
  },
  nl: {
    title: "Privacy",
    intro: "Hoe het huidige product omgaat met documenten, accountgegevens en browseropslag.",
    glance: "In één oogopslag",
    pdf: "PDF-verwerking",
    pdfBody: "In de browser voor de huidige conversiestromen.",
    stored: "Opgeslagen documenten",
    storedBody: "Geüploade PDF's en gegenereerde XML-inhoud worden niet opgeslagen.",
    payments: "Betalingen",
    paymentsBody: "Live betalingsverwerking is momenteel uitgeschakeld.",
    details: "Privacydetails",
    legalTitle: "Juridische afronding vóór lancering",
    legalBody: "Deze pagina beschrijft de huidige technische productstatus; ze vervangt niet de definitieve juridische privacyverklaring. Vóór de lancering moeten de verantwoordelijke en contactgegevens, doeleinden en rechtsgronden, bewaartermijnen, rechten van betrokkenen en de aanvraagprocedure, internationale doorgiften, verwerkers/subverwerkers, cookievereisten en andere toepasselijke Belgische/EU-verplichtingen worden bevestigd en professioneel beoordeeld. Er worden hier geen onbevestigde juridische termen of bewaartermijnen afgeleid.",
    cards: [
      { title: "Documenten en proefgebruik", body: "PDF-facturen worden in uw browser verwerkt met PDF.js voor individuele en bulkconversie. Geüploade PDF's worden niet naar onze servers gestuurd voor verwerking en geüploade PDF's of gegenereerde XML-inhoud worden niet opgeslagen in de accountdatabase. Anoniem proefgebruik wordt lokaal bijgehouden met localStorage." },
      { title: "Accountgegevens na aanmelden", body: "Een aangemeld account kan uw e-mail, naam, identificatie van de authenticatieprovider/het account, gehashte sessie-/authenticatietokens, quotagebruik en metadata van de conversiegeschiedenis bevatten. Productiesessiecookies zijn HttpOnly, SameSite=Lax en Secure." },
      { title: "Providers en infrastructuur", body: "De huidige aanmeldopties zijn Google en e-mail/wachtwoord. De productieapplicatie wordt gehost op Vercel en gebruikt Neon PostgreSQL voor account-, quota- en conversiegeschiedenisgegevens. Live betalingsverwerking is uitgeschakeld. Microsoft en itsme® zijn geplande opties, geen huidige partners." },
      { title: "Cookies en browseropslag", body: "Aangemelde sessies gebruiken authenticatiecookies; anoniem proefgebruik gebruikt localStorage. De exacte cookie-inventaris, toestemmingsvereisten en eventueel niet-essentiële opslaggedrag blijven onderworpen aan de definitieve privacybeoordeling." },
      { title: "Uw huidige controles", body: "Aangemelde gebruikers kunnen de in het dashboard getoonde metadata van de conversiegeschiedenis als CSV exporteren en hun opgeslagen conversiegeschiedenis-metadata verwijderen. Deze controles verwijderen het account of de authenticatiegegevens niet. Het anonieme lokale quota kan worden gewist door sitegegevens te verwijderen." },
    ],
  },
};

export function privacyText(lang: Lang): PrivacyCopy {
  return copy[lang] ?? copy.en;
}
