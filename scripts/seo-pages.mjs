// Single source of truth for prerendered public pages.
// scripts/prerender.mjs turns each entry into dist/<route>/index.html with
// its own title, meta description, canonical, Open Graph/Twitter tags,
// hreflang alternates, JSON-LD (WebPage + BreadcrumbList, plus FAQPage
// where a visible FAQ exists) and extractable body content that React
// replaces on mount. Copy must stay honest: Peppol Suite prepares UBL XML;
// it is not a certified Access Point and never sends on the Peppol network.
export const SITE = "https://peppol-suite.vercel.app";

// Locale landing pages form one hreflang cluster with the homepage.
export const HREFLANG_CLUSTER = [
  { lang: "en-BE", path: "/" },
  { lang: "fr-BE", path: "/fr" },
  { lang: "nl-BE", path: "/nl" },
  { lang: "x-default", path: "/" },
];

const FAQ_CORE = [
  ["Do you send invoices on Peppol?", "No. We generate UBL XML. Your Access Point transmits it."],
  ["Where does my PDF go?", "Single and bulk conversions run in the browser. We store history metadata only if you sign in."],
  ["Will this satisfy the 2026 mandate?", "The mandate requires structured Peppol invoices. This tool produces the file; compliance also depends on complete data and a real Access Point."],
  ["What about scanned paper?", "If pdf.js finds no text, we stop. We do not silently OCR or invent VAT numbers."],
];

export const PAGES = [
  {
    path: "/converter",
    lang: "en",
    breadcrumb: "Converter",
    title: "Convert PDF Invoice to Peppol BIS 3.0 UBL XML — Peppol Suite",
    description:
      "Convert a Belgian PDF invoice to Peppol BIS 3.0 UBL 2.1 XML in your browser: drop a text PDF, review editable fields with confidence marks, download XML for your Access Point.",
    h1: "Convert a PDF invoice to Peppol BIS 3.0 UBL XML",
    intro:
      "Three panels: the PDF, the fields, the XML. Free conversions stay on this device — single conversions run entirely in your browser and the PDF is never uploaded.",
    sections: [
      ["How conversion works", [
        "Drop a text PDF (up to 20 MB, up to 50 pages). It is read with pdf.js in your browser tab; scanned pages with no extractable text are refused instead of guessed — no silent OCR, no invented VAT numbers.",
        "Review every field: seller and buyer names, VAT numbers, dates, totals and invoice lines are editable, each with a confidence mark, so you fix extraction before you export.",
        "Download the Peppol BIS 3.0 UBL 2.1 XML file and hand it to your Peppol Access Point. Peppol Suite is not a certified Access Point and does not send invoices on the Peppol network.",
      ]],
      ["Built for the Belgian mandate", [
        "From 1 January 2026, most B2B invoices in Belgium must be structured e-invoices on Peppol BIS 3.0; a PDF in an email is no longer enough. The converter prepares the structured file from the PDF you already have. Delivery, SMP lookup and network certificates stay with your Access Point (your accountant, bank, or certified provider).",
        "Sign in for five free conversions per month, no card for the free tier. The interface is available in English, French and Dutch.",
      ]],
    ],
    faq: FAQ_CORE,
  },
  {
    path: "/validate",
    lang: "en",
    breadcrumb: "Validate XML",
    title: "Validate Peppol BIS 3.0 UBL XML Online — Peppol Suite",
    description:
      "Paste or upload a UBL invoice and run EN16931 / Peppol BIS 3.0 presence checks in your browser. ZUGFeRD / Factur-X (CII) files are recognised and explained, not checked as UBL.",
    h1: "XML validator for Peppol BIS 3.0 UBL invoices",
    intro:
      "Paste or upload a UBL Invoice. We run EN16931 / Peppol presence checks in your browser — the XML you paste is checked on this device.",
    sections: [
      ["What the validator checks", [
        "Required UBL elements and EN16931 business-rule presence: invoice number, dates, seller and buyer identification and VAT numbers, totals, VAT breakdown and invoice lines. Issues are listed so you can fix the source document before your Access Point rejects it.",
        "Validation here is a product check, not a legal, tax or accounting guarantee, and it does not promise acceptance by every Access Point or tax authority.",
      ]],
      ["ZUGFeRD / Factur-X (CII) files", [
        "ZUGFeRD / Factur-X (CII) files are recognised and explained, not checked as UBL. Version 2.6 / 1.10 applies from 4 January 2027 and is backward compatible — no action needed for Belgian Peppol UBL.",
        "Need UBL instead? Convert the PDF invoice to Peppol BIS 3.0 XML with the converter, then validate the result here as a second look.",
      ]],
    ],
    faq: [
      ["Is my XML uploaded when I validate it?", "No. The checks run in your browser on the XML you paste or upload in this tab."],
      ["Does passing validation guarantee my Access Point accepts the invoice?", "No. It is a product check against EN16931 / Peppol presence rules. Acceptance also depends on your Access Point and complete, accurate invoice data."],
      ...FAQ_CORE.slice(0, 1),
    ],
  },
  {
    path: "/pricing",
    lang: "en",
    breadcrumb: "Pricing",
    title: "Pricing — Free, Pro €14.90 and Business €44.90 — Peppol Suite",
    description:
      "Peppol Suite pricing: Free €0 with 5 conversions/month, Pro €14.90/month or €149/year, Business €44.90/month or €449/year. Payments are not enabled yet — no payment is taken today.",
    h1: "Straightforward monthly volume",
    intro:
      "Sign in for five free conversions/month. No card for the free tier. Founder-approved launch pricing — payments are not enabled yet, so no payment will be taken and no subscription starts today.",
    sections: [
      ["Free — €0", [
        "5 document units/month with a free account (3/month anonymously), browser-side PDF conversion, basic EN16931 validation and XML download.",
      ]],
      ["Pro — €14.9 / month or €149 / year", [
        "100 document units/month and 500 bulk document units/month, bulk ZIP conversion, conversion history and the full validation workflow. Annual billing saves 16.7%.",
      ]],
      ["Business — €44.9 / month or €449 / year", [
        "1,000 document units/month and 10,000 bulk document units/month, bulk ZIP conversion, conversion history and API access. Annual billing saves 16.7%.",
      ]],
      ["What pricing does not include", [
        "Peppol Suite prepares UBL XML; it is not a certified Access Point. Sending invoices on the Peppol network requires your own Access Point, which is a separate service from your accountant, bank or certified provider.",
      ]],
    ],
    faq: FAQ_CORE,
    offers: true,
  },
  {
    path: "/readiness",
    lang: "en",
    breadcrumb: "Readiness Center",
    title: "Peppol Readiness Check Before Conversion — Peppol Suite",
    description:
      "Check your invoice before conversion: upload a text PDF or paste invoice text and see what is complete, what needs attention, and what to fix next for Peppol BIS 3.0.",
    h1: "Readiness Center: check your invoice before conversion",
    intro:
      "Check your invoice before conversion — see what is complete, what needs attention, and what to fix next. Upload a PDF for the fastest path, or paste invoice text when you already have extracted text.",
    sections: [
      ["What the pre-flight covers", [
        "Identity (supplier and customer), payment details such as IBAN and terms, amounts and tax (VAT and totals), invoice lines (items and codes), and validation status — a pre-flight before conversion, not after a rejection.",
        "PDF extraction happens in your browser. We do not send the PDF to an Access Point. Text-based PDFs only (up to 20 MB / 50 pages); scanned invoices are not silently OCR'd or guessed.",
      ]],
      ["Try it without an account", [
        "A free demo invoice is available on the page: no upload, no account — see the score and next steps in seconds, then check your real invoice the same way.",
      ]],
    ],
    faq: [
      ["Does the readiness check send my invoice anywhere?", "No. Extraction and checks run in your browser; the PDF is not sent to an Access Point."],
      ...FAQ_CORE.slice(2, 4),
    ],
  },
  {
    path: "/bulk",
    lang: "en",
    breadcrumb: "Bulk conversion",
    title: "Bulk Convert PDF Invoices to Peppol UBL XML — Peppol Suite",
    description:
      "Drop several PDFs or a ZIP of PDFs and convert them to Peppol BIS 3.0 UBL XML in your browser, with a per-file readiness summary. Bulk needs a plan with bulk document units.",
    h1: "Bulk convert PDF invoices to Peppol UBL XML",
    intro:
      "Drop several PDFs or a ZIP containing PDFs. Each file is parsed in your browser. Bulk processing requires a plan with bulk document units.",
    sections: [
      ["How bulk conversion works", [
        "Each PDF is extracted and checked on this device, file by file, with a readiness summary showing which invoices are ready, which are blocked and why — for example a PDF that is not an invoice, or a ZIP that is invalid, oversized or unsafe.",
        "Download the converted UBL XML files as a ZIP and hand them to your Access Point. Peppol Suite does not transmit them on the Peppol network.",
      ]],
      ["Bulk allowances", [
        "Pro includes 500 bulk document units/month and Business includes 10,000 bulk document units/month, on top of single-conversion units. See pricing for the full plans; payments are not enabled yet.",
      ]],
    ],
    faq: [
      ["Are bulk PDFs uploaded to a server?", "No. Single and bulk conversions run in the browser. We store history metadata only if you sign in."],
      ...FAQ_CORE.slice(0, 1),
    ],
  },
  {
    path: "/about",
    lang: "en",
    breadcrumb: "About",
    title: "About Peppol Suite — Belgian Peppol XML in Your Browser",
    description:
      "Peppol Suite is a browser-first converter and checker that turns PDF invoices into Peppol BIS 3.0 UBL XML for your Access Point. It is not a certified Access Point.",
    h1: "About Peppol Suite",
    intro:
      "Belgian Peppol XML, prepared in your browser. Peppol Suite turns a PDF invoice into Peppol BIS 3.0 UBL 2.1 XML without sending the PDF anywhere.",
    sections: [
      ["What this product is — and is not", [
        "A converter and checker: PDF → editable fields → EN16931 checks → Peppol BIS 3.0 UBL XML you download.",
        "Not a Peppol Access Point. Delivery, C1/C4 legal roles, SMP lookup and network certificates stay with your AP (your accountant, bank, or certified provider). We do not hold Access Point credentials and cannot impersonate a certified AP.",
      ]],
      ["Why browser-first", [
        "Invoices carry VAT numbers, IBANs and pricing. Single and bulk conversions run entirely in your browser with pdf.js, so the PDF never leaves your device for conversion. History metadata is stored only if you sign in; uploaded PDFs and generated XML bodies are not stored.",
        "Text-based PDFs only: if pdf.js finds no text (scanned paper), the tool stops. It does not silently OCR or invent VAT numbers.",
      ]],
      ["Built for Belgium, in three languages", [
        "From 1 January 2026, most B2B invoices in Belgium must be structured e-invoices on Peppol BIS 3.0. The interface is available in English, French and Dutch, with French and Dutch landing pages at /fr and /nl.",
        "The operator's legal identity, enterprise/VAT number, registered address and contact email will be published before paid plans open. No payment is taken before then.",
      ]],
    ],
    faq: FAQ_CORE,
  },
  {
    path: "/contact",
    lang: "en",
    breadcrumb: "Contact",
    title: "Contact Peppol Suite — Legal Identity and Support",
    description:
      "How to reach Peppol Suite: the operator's legal identity and contact email will be published before paid plans open. Until then, start with the converter, validator and help pages.",
    h1: "Contact Peppol Suite",
    intro:
      "The operator's legal identity, enterprise/VAT number, registered address and contact email will be published here before paid plans open. No payment is taken before then, and no contact address is published yet — this page will carry it as soon as it is.",
    sections: [
      ["Before you write", [
        "Most questions are answered on the product pages: how conversion works and what the tool is not (About), what each plan includes (Pricing), how documents and account data are handled (Privacy), and how accounts are isolated (Security).",
        "Trying the tool needs no contact at all: sign in for five free conversions/month, validate UBL XML in the browser, or run the free readiness demo invoice without an account.",
      ]],
      ["Security reports", [
        "Report security issues rather than posting invoice samples that contain personal data. Transport is HTTPS in production, conversion history is scoped to the signed-in user on the server, and generated XML is a file you download — delivering it needs your own Access Point credentials, which we do not hold.",
      ]],
    ],
    faq: [
      ["Is there a support email today?", "Not yet. The contact email will be published on this page together with the operator's legal identity before paid plans open."],
      ...FAQ_CORE.slice(0, 1),
    ],
  },
  {
    path: "/use-cases",
    lang: "en",
    breadcrumb: "Use cases",
    title: "Use Cases — Who Peppol Suite Is For — Peppol Suite",
    description:
      "Freelancers with PDF invoices, accountants preparing client XML, SMEs converting in bulk, and anyone validating UBL before an Access Point sees it.",
    h1: "Use cases: who Peppol Suite is for",
    intro:
      "Peppol Suite prepares Peppol BIS 3.0 UBL XML from the PDF invoices you already have. Your Access Point delivers it. These are the jobs it is built for.",
    sections: [
      ["Freelancers and sole traders issuing PDF invoices", [
        "You invoice from a PDF template and your Belgian B2B customers now need structured Peppol e-invoices. Convert each PDF in the browser, review the fields, download UBL XML and hand it to your Access Point — five free conversions a month, no card.",
      ]],
      ["Accountants and firms preparing client invoices", [
        "Clients send PDFs in every layout. Use the readiness pre-flight to see what is missing (VAT numbers, IBAN, totals, lines) before conversion, keep conversion history per signed-in account, and validate the XML before it reaches the client's Access Point.",
      ]],
      ["SMEs with monthly invoice batches", [
        "Drop a ZIP of PDF invoices into bulk conversion, read the per-file readiness summary, fix the blocked files, and download a ZIP of UBL XML. Pro includes 500 bulk document units/month; Business includes 10,000.",
      ]],
      ["Checking XML you received or generated elsewhere", [
        "Paste or upload a UBL invoice into the validator for EN16931 / Peppol presence checks in the browser. ZUGFeRD / Factur-X (CII) files are recognised and explained instead of failing as broken UBL.",
      ]],
      ["What it is not for", [
        "Sending or receiving invoices on the Peppol network, SMP lookup, or replacing your accounting package. Peppol Suite is not a certified Access Point; delivery stays with your accountant, bank or certified provider.",
      ]],
    ],
    faq: FAQ_CORE.slice(0, 3),
  },
  {
    path: "/compare",
    lang: "en",
    breadcrumb: "Compare",
    title: "Peppol Suite vs Access Point vs Accounting Software — Peppol Suite",
    description:
      "An honest comparison: Peppol Suite prepares UBL XML in your browser; an Access Point transmits it; accounting software manages your books. They solve different parts of the mandate.",
    h1: "Peppol Suite vs an Access Point vs accounting software",
    intro:
      "The Belgian mandate needs a structured Peppol BIS 3.0 invoice delivered through the Peppol network. Different tools cover different parts of that chain — here is where Peppol Suite fits, and where it does not.",
    sections: [
      ["Peppol Suite: prepare the file", [
        "Converts a text PDF invoice into editable fields and Peppol BIS 3.0 UBL 2.1 XML, entirely in your browser, with EN16931 checks, a validator, a readiness pre-flight and bulk ZIP conversion. Free tier: 5 conversions/month. It does not send anything on the Peppol network.",
      ]],
      ["A Peppol Access Point: deliver the file", [
        "A certified Access Point transmits your UBL XML on the Peppol network, handles SMP lookup, certificates and the C1/C4 legal roles, and receives invoices for you. Peppol Suite is not a certified Access Point and cannot replace one — you still need your accountant, bank or certified provider for delivery.",
      ]],
      ["Accounting software: run the books", [
        "Accounting packages manage ledgers, VAT returns and often invoice creation, and many connect to an Access Point for you. If your package already emits Peppol BIS 3.0 UBL, you may not need a converter. Peppol Suite is for the invoices that exist only as PDFs — from your template, a client, or a legacy tool — and for checking XML before delivery.",
      ]],
      ["Writing UBL XML by hand", [
        "UBL 2.1 with EN16931 business rules is exacting: VAT breakdowns, totals and party identification must line up or the receiver rejects the invoice. The converter and validator exist so you review fields and issues instead of debugging XML tags.",
      ]],
    ],
    faq: [
      ["Do I still need an Access Point if I use Peppol Suite?", "Yes. Peppol Suite generates the UBL XML file; your Access Point transmits it on the Peppol network."],
      ["Does Peppol Suite replace my accounting software?", "No. It prepares and checks invoice XML from PDFs. Bookkeeping, VAT returns and delivery stay with your accounting package and Access Point."],
      ...FAQ_CORE.slice(3, 4),
    ],
  },
  {
    path: "/changelog",
    lang: "en",
    breadcrumb: "Changelog",
    title: "Changelog — What Changed in Peppol Suite — Peppol Suite",
    description:
      "Product changes to Peppol Suite: ZUGFeRD / Factur-X detection in the validator, prerendered public pages for search and AI crawlers, and per-route SEO, FR/NL landing pages.",
    h1: "Changelog",
    intro: "What changed in Peppol Suite, newest first. The core UBL conversion engine changes only with regression tests behind it.",
    sections: [
      ["20 December 2026 — Public pages, FR/NL landing pages, honest 404", [
        "Every public page (converter, validator, pricing, readiness, bulk, about, contact, use cases, comparison, privacy, terms, security) now ships its own prerendered HTML with its own title, description, canonical, breadcrumb schema and extractable content, plus French (/fr) and Dutch (/nl) landing pages with hreflang. Unknown URLs return a real 404 page instead of the app shell.",
      ]],
      ["20 December 2026 — Homepage prerender, robots, sitemap, llms.txt", [
        "The homepage is prerendered with hero, pricing and FAQ for crawlers that do not run JavaScript, with canonical/Open Graph/Twitter tags, FAQ schema, explicit AI-crawler allowances in robots.txt, a sitemap and an llms.txt summary.",
      ]],
      ["20 December 2026 — ZUGFeRD / Factur-X detection in the validator", [
        "CII documents pasted into the XML validator now get one clear message — profile, version 2.6 / 1.10 from 4 January 2027, backward compatible, not Peppol UBL, what to do instead — instead of a cascade of missing-UBL-tag errors.",
      ]],
    ],
  },
  {
    path: "/privacy",
    lang: "en",
    breadcrumb: "Privacy",
    title: "Privacy — How Peppol Suite Handles Documents — Peppol Suite",
    description:
      "PDF invoices are processed in your browser; uploaded PDFs and generated XML bodies are not stored. What account data exists, and what legal completion is still pending before launch.",
    h1: "Privacy",
    intro: "How the current product handles documents, account data and browser storage.",
    sections: [
      ["At a glance", [
        "PDFs are processed in your browser for current conversion flows. Uploaded PDFs and generated XML bodies are not stored. Live payment processing is currently disabled.",
      ]],
      ["Documents and trial usage", [
        "PDF invoices are processed in your browser with PDF.js for single-file and bulk conversion. Uploaded PDFs are not sent to our servers for parsing, and uploaded PDFs or generated XML bodies are not stored in the account database.",
      ]],
      ["Signed-in account data", [
        "A signed-in account can contain your email, name, authentication provider/account identifier, hashed session/authentication tokens, quota usage and conversion-history metadata such as invoice number and supplier/customer names. Signed-in users can export dashboard conversion-history metadata as CSV and delete saved conversion-history metadata.",
      ]],
      ["Legal completion before launch", [
        "This page records the current technical product state; it is not the final legal privacy notice. Before launch, the controller and contact details, purposes and legal bases, retention periods, data-subject rights and request process must be confirmed and professionally reviewed. The full current text is on this page in the app, in English, French and Dutch.",
      ]],
    ],
  },
  {
    path: "/terms",
    lang: "en",
    breadcrumb: "Terms",
    title: "Terms of Use — Peppol Suite",
    description:
      "Terms of use for Peppol Suite: you stay responsible for invoice accuracy and your Access Point; the service is provided as-is; legal identity is published before paid plans open.",
    h1: "Terms of use",
    intro:
      "Peppol Suite generates UBL XML from your invoices. It is not a certified Access Point and does not send invoices on the Peppol network.",
    sections: [
      ["Your responsibility", [
        "You remain responsible for the completeness and accuracy of every invoice, for choosing a certified Access Point, and for meeting the Belgian and EU invoicing rules that apply to your transactions.",
      ]],
      ["Allowances and pricing", [
        "The anonymous trial currently allows three document units per month in the browser. Signed-in accounts use server-enforced plan allowances; the current Free allowance is five document units per month. Pro is €14.90/month or €149/year and Business is €44.90/month or €449/year. Payments are not enabled yet — no payment is taken under this draft.",
      ]],
      ["As-is service", [
        "The service is provided as-is. We do not warrant that generated XML will be accepted by every Access Point or tax authority. Validation performed by Peppol Suite is a product check, not a legal, tax, accounting, or acceptance guarantee.",
      ]],
      ["Legal identity", [
        "These terms are an operational product draft pending final company identity, commercial terms, payment activation terms and professional legal review. The operator's legal identity, enterprise/VAT number, registered address and contact email will be published here before paid plans open. Belgian law is intended to apply, subject to mandatory rights. Product draft last updated 18 September 2026. The full current text is on this page in the app, in English, French and Dutch.",
      ]],
    ],
  },
  {
    path: "/security",
    lang: "en",
    breadcrumb: "Security",
    title: "Security — Account Isolation and Browser-First Conversion — Peppol Suite",
    description:
      "Accounts are isolated, conversion history is scoped to the signed-in user, transport is HTTPS, and Peppol Suite never holds your Access Point credentials.",
    h1: "Security",
    intro: "How Peppol Suite protects accounts and documents — and what it deliberately never holds.",
    sections: [
      ["Account isolation", [
        "Accounts are isolated: conversion history is scoped to the signed-in user on the server. We never accept a client-supplied user id.",
      ]],
      ["No Access Point credentials", [
        "Generated XML is a file you download. Delivering it on the Peppol network requires your own Access Point credentials — we do not hold them and we cannot impersonate a certified AP.",
      ]],
      ["Documents stay in the browser", [
        "Single and bulk PDF conversions run in your browser; uploaded PDFs and generated XML bodies are not stored. Transport is HTTPS in production. Report security issues rather than posting invoice samples that contain personal data.",
      ]],
    ],
  },
  {
    path: "/fr",
    lang: "fr",
    locale: "fr_BE",
    hreflangCluster: true,
    breadcrumb: "Français",
    title: "Peppol Suite — Convertir une facture PDF en XML Peppol BIS 3.0",
    description:
      "Convertissez vos factures PDF belges en XML UBL 2.1 Peppol BIS 3.0 dans votre navigateur. Offre gratuite : 5 conversions/mois, sans carte. Pas un point d'accès certifié — votre point d'accès transmet.",
    h1: "Transformez une facture PDF en XML Peppol BIS 3.0 — sans envoyer le PDF nulle part.",
    intro:
      "Belgique · mandat B2B 1er janvier 2026. Les conversions unitaires s’exécutent dans votre navigateur. Vous obtenez un fichier UBL 2.1 prêt pour votre point d’accès Peppol. Nous ne sommes pas un point d’accès certifié et nous n’envoyons pas de factures sur le réseau Peppol.",
    sections: [
      ["Ce que ce produit est — et n'est pas", [
        "Un convertisseur et un contrôleur : PDF → champs éditables → contrôles EN16931 → XML UBL Peppol BIS 3.0 à télécharger.",
        "Pas un point d’accès Peppol. L’acheminement, les rôles C1/C4, le SMP et les certificats restent chez votre point d’accès.",
      ]],
      ["Fonctionnement", [
        "Déposez un PDF texte : lecture via pdf.js dans l'onglet. Les scans sans texte sont refusés, sans invention.",
        "Vérifiez chaque champ : TVA, totaux et dates sont éditables, avec un niveau de confiance.",
        "Téléchargez le XML UBL : remettez le fichier à votre point d'accès. Validez-le d'abord si besoin.",
      ]],
      ["Tarifs", [
        "Connectez-vous pour cinq conversions gratuites/mois. Pas de carte pour l'offre gratuite. Pro : 14,90 €/mois ou 149 €/an. Business : 44,90 €/mois ou 449 €/an. Les paiements ne sont pas encore activés — aucun paiement ne sera prélevé aujourd'hui.",
      ]],
    ],
    faq: [
      ["Envoyez-vous les factures sur Peppol ?", "Non. Nous générons le XML UBL. Votre point d'accès le transmet."],
      ["Où va mon PDF ?", "Les conversions s'exécutent dans le navigateur. L'historique n'est stocké que si vous vous connectez."],
      ["Est-ce conforme au mandat 2026 ?", "Le mandat exige une facture Peppol structurée. Cet outil produit le fichier ; la conformité dépend aussi des données et d'un vrai point d'accès."],
      ["Et les scans papier ?", "Sans texte extractible, nous nous arrêtons. Pas d'OCR silencieux, pas de n° TVA inventé."],
    ],
  },
  {
    path: "/nl",
    lang: "nl",
    locale: "nl_BE",
    hreflangCluster: true,
    breadcrumb: "Nederlands",
    title: "Peppol Suite — Pdf-factuur omzetten naar Peppol BIS 3.0 XML",
    description:
      "Zet Belgische pdf-facturen om naar Peppol BIS 3.0 UBL 2.1 XML in uw browser. Gratis laag: 5 conversies/maand, geen kaart. Geen gecertificeerd Access Point — uw toegangspunt verstuurt.",
    h1: "Zet een pdf-factuur om in Peppol BIS 3.0 XML — zonder de pdf ergens naartoe te sturen.",
    intro:
      "België · B2B-verplichting 1 januari 2026. Enkele conversies draaien volledig in uw browser. U krijgt een UBL 2.1-bestand klaar voor uw Peppol-toegangspunt. Wij zijn geen gecertificeerd toegangspunt en versturen geen facturen over het Peppol-netwerk.",
    sections: [
      ["Wat dit product is — en niet is", [
        "Een omzetter en controleur: pdf → bewerkbare velden → EN16931-controles → Peppol BIS 3.0 UBL-XML om te downloaden.",
        "Geen Peppol-toegangspunt. Verzending, C1/C4-rollen, SMP en certificaten blijven bij uw toegangspunt.",
      ]],
      ["Werking", [
        "Sleep een tekst-pdf: we lezen het bestand met pdf.js in dit tabblad. Scans zonder tekst worden geweigerd.",
        "Controleer elk veld: btw, totalen en data zijn bewerkbaar, met een betrouwbaarheidsmarkering.",
        "Download UBL-XML: geef het bestand aan uw toegangspunt. Valideer eerst als u dat wilt.",
      ]],
      ["Prijzen", [
        "Meld u aan voor vijf gratis conversies/maand. Geen kaart voor de gratis laag. Pro: €14,90/maand of €149/jaar. Business: €44,90/maand of €449/jaar. Betalingen zijn nog niet ingeschakeld — er wordt vandaag geen betaling geïnd.",
      ]],
    ],
    faq: [
      ["Versturen jullie facturen over Peppol?", "Nee. Wij maken UBL-XML. Uw toegangspunt verstuurt ze."],
      ["Waar gaat mijn pdf naartoe?", "Conversies draaien in de browser. Geschiedenis bewaren we alleen als u zich aanmeldt."],
      ["Voldoet dit aan de verplichting van 2026?", "Die verplicht een gestructureerde Peppol-factuur. Deze tool maakt het bestand; naleving hangt ook af van volledige data en een echt toegangspunt."],
      ["En gescande papierfacturen?", "Zonder extraheerbare tekst stoppen we. Geen stille OCR, geen verzonnen btw-nummers."],
    ],
  },
];

// Internal links rendered in every prerendered page footer (and mirrored in
// the app footer) so crawlers can reach every public page from every page.
export const INTERNAL_LINKS = [
  ["/", "Peppol Suite home"],
  ["/converter", "Convert PDF to Peppol XML"],
  ["/validate", "Validate UBL XML"],
  ["/readiness", "Readiness Center"],
  ["/bulk", "Bulk conversion"],
  ["/pricing", "Pricing"],
  ["/use-cases", "Use cases"],
  ["/compare", "Compare: Access Point vs accounting software"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/changelog", "Changelog"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/security", "Security"],
  ["/fr", "Français"],
  ["/nl", "Nederlands"],
];
