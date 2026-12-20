import type { Lang } from "@/lib/peppol/i18n";

// Copy for the public content pages (about, contact, use cases, compare,
// changelog). English sections mirror scripts/seo-pages.mjs, which feeds
// the prerendered HTML crawlers read; keep the two in step (the
// seo-pages regression checks the shared headings).
export type ContentPageCopy = {
  kicker: string;
  title: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const CONTENT_PAGES: Record<string, Record<Lang, ContentPageCopy>> = {
  about: {
    en: {
      kicker: "About",
      title: "About Peppol Suite",
      intro:
        "Belgian Peppol XML, prepared in your browser. Peppol Suite turns a PDF invoice into Peppol BIS 3.0 UBL 2.1 XML without sending the PDF anywhere.",
      sections: [
        {
          heading: "What this product is — and is not",
          paragraphs: [
            "A converter and checker: PDF → editable fields → EN16931 checks → Peppol BIS 3.0 UBL XML you download.",
            "Not a Peppol Access Point. Delivery, C1/C4 legal roles, SMP lookup and network certificates stay with your AP (your accountant, bank, or certified provider). We do not hold Access Point credentials and cannot impersonate a certified AP.",
          ],
        },
        {
          heading: "Why browser-first",
          paragraphs: [
            "Invoices carry VAT numbers, IBANs and pricing. Single and bulk conversions run entirely in your browser with pdf.js, so the PDF never leaves your device for conversion. History metadata is stored only if you sign in; uploaded PDFs and generated XML bodies are not stored.",
            "Text-based PDFs only: if pdf.js finds no text (scanned paper), the tool stops. It does not silently OCR or invent VAT numbers.",
          ],
        },
        {
          heading: "Built for Belgium, in three languages",
          paragraphs: [
            "From 1 January 2026, most B2B invoices in Belgium must be structured e-invoices on Peppol BIS 3.0. The interface is available in English, French and Dutch, with French and Dutch landing pages at /fr and /nl.",
            "The operator's legal identity, enterprise/VAT number, registered address and contact email will be published before paid plans open. No payment is taken before then.",
          ],
        },
      ],
    },
    fr: {
      kicker: "À propos",
      title: "À propos de Peppol Suite",
      intro:
        "XML Peppol belge, préparé dans votre navigateur. Peppol Suite transforme une facture PDF en XML UBL 2.1 Peppol BIS 3.0 sans envoyer le PDF nulle part.",
      sections: [
        {
          heading: "Ce que ce produit est — et n’est pas",
          paragraphs: [
            "Un convertisseur et un contrôleur : PDF → champs éditables → contrôles EN16931 → XML UBL Peppol BIS 3.0 à télécharger.",
            "Pas un point d’accès Peppol. L’acheminement, les rôles C1/C4, le SMP et les certificats restent chez votre point d’accès. Nous ne détenons pas d’identifiants de point d’accès et ne pouvons pas usurper l’identité d’un point d’accès certifié.",
          ],
        },
        {
          heading: "Pourquoi le navigateur d’abord",
          paragraphs: [
            "Les factures contiennent des numéros de TVA, des IBAN et des prix. Les conversions unitaires et par lot s’exécutent entièrement dans votre navigateur avec pdf.js : le PDF ne quitte pas votre appareil pour la conversion. L’historique n’est stocké que si vous vous connectez ; les PDF importés et les contenus XML générés ne sont pas stockés.",
            "PDF texte uniquement : sans texte extractible (scan papier), l’outil s’arrête. Pas d’OCR silencieux, pas de n° TVA inventé.",
          ],
        },
        {
          heading: "Conçu pour la Belgique, en trois langues",
          paragraphs: [
            "Depuis le 1er janvier 2026, la plupart des factures B2B en Belgique doivent être des e-factures structurées Peppol BIS 3.0. L’interface est disponible en anglais, français et néerlandais.",
            "L’identité juridique de l’exploitant, son numéro d’entreprise/TVA, son adresse et son e-mail de contact seront publiés avant l’ouverture des offres payantes. Aucun paiement n’est prélevé avant.",
          ],
        },
      ],
    },
    nl: {
      kicker: "Over ons",
      title: "Over Peppol Suite",
      intro:
        "Belgische Peppol-XML, klaar in uw browser. Peppol Suite zet een pdf-factuur om in Peppol BIS 3.0 UBL 2.1-XML zonder de pdf ergens naartoe te sturen.",
      sections: [
        {
          heading: "Wat dit product is — en niet is",
          paragraphs: [
            "Een omzetter en controleur: pdf → bewerkbare velden → EN16931-controles → Peppol BIS 3.0 UBL-XML om te downloaden.",
            "Geen Peppol-toegangspunt. Verzending, C1/C4-rollen, SMP en certificaten blijven bij uw toegangspunt. Wij bewaren geen toegangsgegevens van een Access Point en kunnen ons niet voordoen als gecertificeerd toegangspunt.",
          ],
        },
        {
          heading: "Waarom browser-eerst",
          paragraphs: [
            "Facturen bevatten btw-nummers, IBAN’s en prijzen. Enkele en bulkconversies draaien volledig in uw browser met pdf.js, dus de pdf verlaat uw toestel niet voor de conversie. Geschiedenis bewaren we alleen als u zich aanmeldt; geüploade PDF’s en gegenereerde XML-inhoud worden niet opgeslagen.",
            "Alleen tekst-pdf’s: zonder extraheerbare tekst (papieren scan) stopt de tool. Geen stille OCR, geen verzonnen btw-nummers.",
          ],
        },
        {
          heading: "Gebouwd voor België, in drie talen",
          paragraphs: [
            "Sinds 1 januari 2026 moeten de meeste B2B-facturen in België gestructureerde e-facturen op Peppol BIS 3.0 zijn. De interface is beschikbaar in het Engels, Frans en Nederlands.",
            "De juridische identiteit van de exploitant, het ondernemings-/btw-nummer, het adres en het contact-e-mailadres worden gepubliceerd vóór betaalde plannen openen. Er wordt daarvoor geen betaling geïnd.",
          ],
        },
      ],
    },
  },
  contact: {
    en: {
      kicker: "Contact",
      title: "Contact Peppol Suite",
      intro:
        "The operator's legal identity, enterprise/VAT number, registered address and contact email will be published here before paid plans open. No payment is taken before then, and no contact address is published yet — this page will carry it as soon as it is.",
      sections: [
        {
          heading: "Before you write",
          paragraphs: [
            "Most questions are answered on the product pages: how conversion works and what the tool is not (About), what each plan includes (Pricing), how documents and account data are handled (Privacy), and how accounts are isolated (Security).",
            "Trying the tool needs no contact at all: sign in for five free conversions/month, validate UBL XML in the browser, or run the free readiness demo invoice without an account.",
          ],
        },
        {
          heading: "Security reports",
          paragraphs: [
            "Report security issues rather than posting invoice samples that contain personal data. Transport is HTTPS in production, conversion history is scoped to the signed-in user on the server, and generated XML is a file you download — delivering it needs your own Access Point credentials, which we do not hold.",
          ],
        },
      ],
    },
    fr: {
      kicker: "Contact",
      title: "Contacter Peppol Suite",
      intro:
        "L’identité juridique de l’exploitant, son numéro d’entreprise/TVA, son adresse et son e-mail de contact seront publiés ici avant l’ouverture des offres payantes. Aucun paiement n’est prélevé avant, et aucune adresse de contact n’est encore publiée — cette page la portera dès qu’elle le sera.",
      sections: [
        {
          heading: "Avant d’écrire",
          paragraphs: [
            "La plupart des questions trouvent leur réponse sur les pages produit : fonctionnement et limites de l’outil (À propos), contenu de chaque offre (Tarifs), traitement des documents et des données de compte (Confidentialité), isolation des comptes (Sécurité).",
            "Essayer l’outil ne demande aucun contact : connectez-vous pour cinq conversions gratuites/mois, validez du XML UBL dans le navigateur, ou lancez la facture démo de préparation sans compte.",
          ],
        },
        {
          heading: "Signalements de sécurité",
          paragraphs: [
            "Signalez les problèmes de sécurité plutôt que de publier des exemples de factures contenant des données personnelles. La transmission utilise HTTPS en production, l’historique est associé à l’utilisateur connecté côté serveur, et le XML généré est un fichier que vous téléchargez.",
          ],
        },
      ],
    },
    nl: {
      kicker: "Contact",
      title: "Contact met Peppol Suite",
      intro:
        "De juridische identiteit van de exploitant, het ondernemings-/btw-nummer, het adres en het contact-e-mailadres worden hier gepubliceerd vóór betaalde plannen openen. Er wordt daarvoor geen betaling geïnd en er is nog geen contactadres gepubliceerd — deze pagina draagt het zodra dat zo is.",
      sections: [
        {
          heading: "Voordat u schrijft",
          paragraphs: [
            "De meeste vragen worden beantwoord op de productpagina’s: hoe conversie werkt en wat de tool niet is (Over ons), wat elk plan bevat (Prijzen), hoe documenten en accountgegevens worden verwerkt (Privacy) en hoe accounts gescheiden zijn (Beveiliging).",
            "De tool proberen vraagt geen contact: meld u aan voor vijf gratis conversies/maand, valideer UBL-XML in de browser, of draai de gratis demo-factuur zonder account.",
          ],
        },
        {
          heading: "Beveiligingsmeldingen",
          paragraphs: [
            "Meld beveiligingsproblemen in plaats van factuurvoorbeelden met persoonsgegevens te publiceren. In productie gebruikt de verbinding HTTPS, de conversiegeschiedenis is op de server gekoppeld aan de aangemelde gebruiker, en gegenereerde XML is een bestand dat u downloadt.",
          ],
        },
      ],
    },
  },
  "use-cases": {
    en: {
      kicker: "Use cases",
      title: "Use cases: who Peppol Suite is for",
      intro:
        "Peppol Suite prepares Peppol BIS 3.0 UBL XML from the PDF invoices you already have. Your Access Point delivers it. These are the jobs it is built for.",
      sections: [
        {
          heading: "Freelancers and sole traders issuing PDF invoices",
          paragraphs: [
            "You invoice from a PDF template and your Belgian B2B customers now need structured Peppol e-invoices. Convert each PDF in the browser, review the fields, download UBL XML and hand it to your Access Point — five free conversions a month, no card.",
          ],
        },
        {
          heading: "Accountants and firms preparing client invoices",
          paragraphs: [
            "Clients send PDFs in every layout. Use the readiness pre-flight to see what is missing (VAT numbers, IBAN, totals, lines) before conversion, keep conversion history per signed-in account, and validate the XML before it reaches the client's Access Point.",
          ],
        },
        {
          heading: "SMEs with monthly invoice batches",
          paragraphs: [
            "Drop a ZIP of PDF invoices into bulk conversion, read the per-file readiness summary, fix the blocked files, and download a ZIP of UBL XML. Pro includes 500 bulk document units/month; Business includes 10,000.",
          ],
        },
        {
          heading: "Checking XML you received or generated elsewhere",
          paragraphs: [
            "Paste or upload a UBL invoice into the validator for EN16931 / Peppol presence checks in the browser. ZUGFeRD / Factur-X (CII) files are recognised and explained instead of failing as broken UBL.",
          ],
        },
        {
          heading: "What it is not for",
          paragraphs: [
            "Sending or receiving invoices on the Peppol network, SMP lookup, or replacing your accounting package. Peppol Suite is not a certified Access Point; delivery stays with your accountant, bank or certified provider.",
          ],
        },
      ],
    },
    fr: {
      kicker: "Cas d’usage",
      title: "Cas d’usage : pour qui est Peppol Suite",
      intro:
        "Peppol Suite prépare du XML UBL Peppol BIS 3.0 à partir des factures PDF que vous avez déjà. Votre point d’accès le livre. Voici les tâches pour lesquelles il est conçu.",
      sections: [
        {
          heading: "Indépendants qui émettent des factures PDF",
          paragraphs: [
            "Vous facturez depuis un modèle PDF et vos clients B2B belges exigent désormais des e-factures Peppol structurées. Convertissez chaque PDF dans le navigateur, vérifiez les champs, téléchargez le XML UBL et remettez-le à votre point d’accès — cinq conversions gratuites par mois, sans carte.",
          ],
        },
        {
          heading: "Comptables et cabinets qui préparent les factures clients",
          paragraphs: [
            "Les clients envoient des PDF dans tous les formats. Utilisez le contrôle de préparation pour voir ce qui manque (numéros de TVA, IBAN, totaux, lignes) avant conversion, gardez l’historique par compte connecté et validez le XML avant qu’il n’atteigne le point d’accès du client.",
          ],
        },
        {
          heading: "PME avec des lots mensuels de factures",
          paragraphs: [
            "Déposez un ZIP de factures PDF dans la conversion par lot, lisez le résumé de préparation par fichier, corrigez les fichiers bloqués et téléchargez un ZIP de XML UBL. Pro inclut 500 unités de documents en lot/mois ; Business en inclut 10 000.",
          ],
        },
        {
          heading: "Contrôler du XML reçu ou généré ailleurs",
          paragraphs: [
            "Collez ou importez une facture UBL dans le validateur pour des contrôles EN16931 / Peppol dans le navigateur. Les fichiers ZUGFeRD / Factur-X (CII) sont reconnus et expliqués au lieu d’échouer comme du UBL cassé.",
          ],
        },
        {
          heading: "Ce pour quoi il n’est pas fait",
          paragraphs: [
            "Envoyer ou recevoir des factures sur le réseau Peppol, la recherche SMP, ou remplacer votre logiciel comptable. Peppol Suite n’est pas un point d’accès certifié ; la livraison reste chez votre comptable, votre banque ou un fournisseur certifié.",
          ],
        },
      ],
    },
    nl: {
      kicker: "Toepassingen",
      title: "Toepassingen: voor wie Peppol Suite is",
      intro:
        "Peppol Suite maakt Peppol BIS 3.0 UBL-XML van de pdf-facturen die u al heeft. Uw toegangspunt levert ze. Dit zijn de taken waarvoor het gebouwd is.",
      sections: [
        {
          heading: "Freelancers en eenmanszaken met pdf-facturen",
          paragraphs: [
            "U factureert vanuit een pdf-sjabloon en uw Belgische B2B-klanten hebben nu gestructureerde Peppol-e-facturen nodig. Zet elke pdf om in de browser, controleer de velden, download UBL-XML en geef het aan uw toegangspunt — vijf gratis conversies per maand, geen kaart.",
          ],
        },
        {
          heading: "Accountants en kantoren die klantfacturen voorbereiden",
          paragraphs: [
            "Klanten sturen pdf’s in elke lay-out. Gebruik de readiness-controle om te zien wat ontbreekt (btw-nummers, IBAN, totalen, lijnen) vóór conversie, bewaar geschiedenis per aangemeld account en valideer de XML voordat die het toegangspunt van de klant bereikt.",
          ],
        },
        {
          heading: "Kmo’s met maandelijkse factuurbatches",
          paragraphs: [
            "Sleep een ZIP met pdf-facturen in bulkconversie, lees de readiness-samenvatting per bestand, herstel de geblokkeerde bestanden en download een ZIP met UBL-XML. Pro bevat 500 bulkdocumenteenheden/maand; Business bevat er 10.000.",
          ],
        },
        {
          heading: "XML controleren die u elders kreeg of maakte",
          paragraphs: [
            "Plak of upload een UBL-factuur in de validator voor EN16931- / Peppol-controles in de browser. ZUGFeRD- / Factur-X-bestanden (CII) worden herkend en uitgelegd in plaats van te falen als kapotte UBL.",
          ],
        },
        {
          heading: "Waarvoor het niet is",
          paragraphs: [
            "Facturen versturen of ontvangen over het Peppol-netwerk, SMP-opzoeking, of uw boekhoudpakket vervangen. Peppol Suite is geen gecertificeerd Access Point; levering blijft bij uw accountant, bank of gecertificeerde provider.",
          ],
        },
      ],
    },
  },
  compare: {
    en: {
      kicker: "Compare",
      title: "Peppol Suite vs an Access Point vs accounting software",
      intro:
        "The Belgian mandate needs a structured Peppol BIS 3.0 invoice delivered through the Peppol network. Different tools cover different parts of that chain — here is where Peppol Suite fits, and where it does not.",
      sections: [
        {
          heading: "Peppol Suite: prepare the file",
          paragraphs: [
            "Converts a text PDF invoice into editable fields and Peppol BIS 3.0 UBL 2.1 XML, entirely in your browser, with EN16931 checks, a validator, a readiness pre-flight and bulk ZIP conversion. Free tier: 5 conversions/month. It does not send anything on the Peppol network.",
          ],
        },
        {
          heading: "A Peppol Access Point: deliver the file",
          paragraphs: [
            "A certified Access Point transmits your UBL XML on the Peppol network, handles SMP lookup, certificates and the C1/C4 legal roles, and receives invoices for you. Peppol Suite is not a certified Access Point and cannot replace one — you still need your accountant, bank or certified provider for delivery.",
          ],
        },
        {
          heading: "Accounting software: run the books",
          paragraphs: [
            "Accounting packages manage ledgers, VAT returns and often invoice creation, and many connect to an Access Point for you. If your package already emits Peppol BIS 3.0 UBL, you may not need a converter. Peppol Suite is for the invoices that exist only as PDFs — from your template, a client, or a legacy tool — and for checking XML before delivery.",
          ],
        },
        {
          heading: "Writing UBL XML by hand",
          paragraphs: [
            "UBL 2.1 with EN16931 business rules is exacting: VAT breakdowns, totals and party identification must line up or the receiver rejects the invoice. The converter and validator exist so you review fields and issues instead of debugging XML tags.",
          ],
        },
      ],
    },
    fr: {
      kicker: "Comparer",
      title: "Peppol Suite vs un point d’accès vs un logiciel comptable",
      intro:
        "Le mandat belge exige une facture structurée Peppol BIS 3.0 livrée via le réseau Peppol. Différents outils couvrent différentes parties de cette chaîne — voici où Peppol Suite s’insère, et où il ne s’insère pas.",
      sections: [
        {
          heading: "Peppol Suite : préparer le fichier",
          paragraphs: [
            "Convertit une facture PDF texte en champs éditables et en XML UBL 2.1 Peppol BIS 3.0, entièrement dans votre navigateur, avec contrôles EN16931, validateur, contrôle de préparation et conversion ZIP par lot. Offre gratuite : 5 conversions/mois. Il n’envoie rien sur le réseau Peppol.",
          ],
        },
        {
          heading: "Un point d’accès Peppol : livrer le fichier",
          paragraphs: [
            "Un point d’accès certifié transmet votre XML UBL sur le réseau Peppol, gère la recherche SMP, les certificats et les rôles juridiques C1/C4, et reçoit les factures pour vous. Peppol Suite n’est pas un point d’accès certifié et ne peut pas le remplacer — il vous faut toujours votre comptable, votre banque ou un fournisseur certifié pour la livraison.",
          ],
        },
        {
          heading: "Un logiciel comptable : tenir les livres",
          paragraphs: [
            "Les logiciels comptables gèrent les journaux, les déclarations TVA et souvent la création de factures, et beaucoup se connectent à un point d’accès pour vous. Si votre logiciel émet déjà du UBL Peppol BIS 3.0, vous n’avez peut-être pas besoin d’un convertisseur. Peppol Suite sert aux factures qui n’existent qu’en PDF et au contrôle du XML avant livraison.",
          ],
        },
        {
          heading: "Écrire du XML UBL à la main",
          paragraphs: [
            "UBL 2.1 avec les règles EN16931 est exigeant : ventilations TVA, totaux et identification des parties doivent concorder, sinon le destinataire rejette la facture. Le convertisseur et le validateur existent pour vérifier des champs et des problèmes plutôt que déboguer des balises XML.",
          ],
        },
      ],
    },
    nl: {
      kicker: "Vergelijken",
      title: "Peppol Suite vs een Access Point vs boekhoudsoftware",
      intro:
        "De Belgische verplichting vraagt een gestructureerde Peppol BIS 3.0-factuur die via het Peppol-netwerk wordt geleverd. Verschillende tools dekken verschillende delen van die keten — hier past Peppol Suite, en hier niet.",
      sections: [
        {
          heading: "Peppol Suite: het bestand voorbereiden",
          paragraphs: [
            "Zet een tekst-pdf-factuur om in bewerkbare velden en Peppol BIS 3.0 UBL 2.1-XML, volledig in uw browser, met EN16931-controles, een validator, een readiness-controle en bulk-ZIP-conversie. Gratis laag: 5 conversies/maand. Het verstuurt niets over het Peppol-netwerk.",
          ],
        },
        {
          heading: "Een Peppol Access Point: het bestand leveren",
          paragraphs: [
            "Een gecertificeerd Access Point verstuurt uw UBL-XML over het Peppol-netwerk, regelt SMP-opzoeking, certificaten en de C1/C4-juridische rollen, en ontvangt facturen voor u. Peppol Suite is geen gecertificeerd Access Point en kan er geen vervangen — voor levering heeft u nog steeds uw accountant, bank of gecertificeerde provider nodig.",
          ],
        },
        {
          heading: "Boekhoudsoftware: de boeken bijhouden",
          paragraphs: [
            "Boekhoudpakketten beheren grootboeken, btw-aangiften en vaak factuurcreatie, en veel verbinden voor u met een Access Point. Als uw pakket al Peppol BIS 3.0 UBL maakt, heeft u misschien geen omzetter nodig. Peppol Suite is voor facturen die alleen als pdf bestaan en voor het controleren van XML vóór levering.",
          ],
        },
        {
          heading: "UBL-XML met de hand schrijven",
          paragraphs: [
            "UBL 2.1 met EN16931-regels is veeleisend: btw-uitsplitsingen, totalen en partij-identificatie moeten kloppen, anders weigert de ontvanger de factuur. De omzetter en validator bestaan zodat u velden en problemen controleert in plaats van XML-tags te debuggen.",
          ],
        },
      ],
    },
  },
  changelog: {
    en: {
      kicker: "Changelog",
      title: "Changelog",
      intro:
        "What changed in Peppol Suite, newest first. The core UBL conversion engine changes only with regression tests behind it.",
      sections: [
        {
          heading: "20 December 2026 — Public pages, FR/NL landing pages, honest 404",
          paragraphs: [
            "Every public page (converter, validator, pricing, readiness, bulk, about, contact, use cases, comparison, privacy, terms, security) now ships its own prerendered HTML with its own title, description, canonical, breadcrumb schema and extractable content, plus French (/fr) and Dutch (/nl) landing pages with hreflang. Unknown URLs return a real 404 page instead of the app shell.",
          ],
        },
        {
          heading: "20 December 2026 — Homepage prerender, robots, sitemap, llms.txt",
          paragraphs: [
            "The homepage is prerendered with hero, pricing and FAQ for crawlers that do not run JavaScript, with canonical/Open Graph/Twitter tags, FAQ schema, explicit AI-crawler allowances in robots.txt, a sitemap and an llms.txt summary.",
          ],
        },
        {
          heading: "20 December 2026 — ZUGFeRD / Factur-X detection in the validator",
          paragraphs: [
            "CII documents pasted into the XML validator now get one clear message — profile, version 2.6 / 1.10 from 4 January 2027, backward compatible, not Peppol UBL, what to do instead — instead of a cascade of missing-UBL-tag errors.",
          ],
        },
      ],
    },
    fr: {
      kicker: "Journal des modifications",
      title: "Journal des modifications",
      intro:
        "Ce qui a changé dans Peppol Suite, du plus récent au plus ancien. Le moteur de conversion UBL ne change qu’avec des tests de régression.",
      sections: [
        {
          heading: "20 décembre 2026 — Pages publiques, pages FR/NL, vrai 404",
          paragraphs: [
            "Chaque page publique livre désormais son propre HTML pré-rendu avec son titre, sa description, son canonique, son schéma de fil d’Ariane et son contenu extractible, plus des pages d’atterrissage en français (/fr) et néerlandais (/nl) avec hreflang. Les URL inconnues renvoient une vraie page 404.",
          ],
        },
        {
          heading: "20 décembre 2026 — Page d’accueil pré-rendue, robots, sitemap, llms.txt",
          paragraphs: [
            "La page d’accueil est pré-rendue avec héros, tarifs et FAQ pour les robots qui n’exécutent pas JavaScript, avec balises canonique/Open Graph/Twitter, schéma FAQ, autorisations explicites pour les robots IA dans robots.txt, un sitemap et un résumé llms.txt.",
          ],
        },
        {
          heading: "20 décembre 2026 — Détection ZUGFeRD / Factur-X dans le validateur",
          paragraphs: [
            "Les documents CII collés dans le validateur reçoivent désormais un message clair — profil, version 2.6 / 1.10 dès le 4 janvier 2027, rétrocompatible, pas du UBL Peppol, quoi faire à la place — au lieu d’une cascade d’erreurs de balises UBL manquantes.",
          ],
        },
      ],
    },
    nl: {
      kicker: "Wijzigingen",
      title: "Wijzigingen",
      intro:
        "Wat er veranderde in Peppol Suite, nieuwste eerst. De kern-UBL-conversiemotor verandert alleen met regressietests erachter.",
      sections: [
        {
          heading: "20 december 2026 — Publieke pagina’s, FR/NL-landingspagina’s, echte 404",
          paragraphs: [
            "Elke publieke pagina levert nu eigen vooraf gerenderde HTML met eigen titel, beschrijving, canonical, breadcrumb-schema en uitleesbare inhoud, plus Franse (/fr) en Nederlandse (/nl) landingspagina’s met hreflang. Onbekende URL’s geven een echte 404-pagina.",
          ],
        },
        {
          heading: "20 december 2026 — Homepage vooraf gerenderd, robots, sitemap, llms.txt",
          paragraphs: [
            "De homepage is vooraf gerenderd met hero, prijzen en FAQ voor crawlers die geen JavaScript draaien, met canonical/Open Graph/Twitter-tags, FAQ-schema, expliciete AI-crawler-toelatingen in robots.txt, een sitemap en een llms.txt-samenvatting.",
          ],
        },
        {
          heading: "20 december 2026 — ZUGFeRD- / Factur-X-detectie in de validator",
          paragraphs: [
            "CII-documenten in de XML-validator krijgen nu één duidelijke melding — profiel, versie 2.6 / 1.10 vanaf 4 januari 2027, achterwaarts compatibel, geen Peppol UBL, wat in plaats daarvan te doen — in plaats van een cascade van ontbrekende-UBL-tagfouten.",
          ],
        },
      ],
    },
  },
};
