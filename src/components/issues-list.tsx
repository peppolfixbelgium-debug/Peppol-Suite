import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { ValidationIssue, ValidationResult } from "@/lib/peppol/types";
import { t, type Lang } from "@/lib/peppol/i18n";

// The validation core (validate.ts) emits English message/hint pairs keyed
// by a stable rule code. This UI layer localizes them by code for FR/NL
// without touching the core; unknown codes fall back to the original text.
// Placeholders: {line} invoice-line number, {role} seller/buyer,
// {a}/{b} amounts in order, {v} an embedded code/identifier value.
type LocalizedIssue = { fr: [string, string]; nl: [string, string] };

const ISSUE_COPY: Record<string, LocalizedIssue> = {
  "BR-02": { fr: ["Le numéro de facture est manquant.", "BT-1 (EN16931) est obligatoire."], nl: ["Factuurnummer ontbreekt.", "BT-1 (EN16931) is verplicht."] },
  "BR-03": { fr: ["La date d’émission doit être au format AAAA-MM-JJ.", "Utilisez une date ISO."], nl: ["Factuurdatum moet JJJJ-MM-DD zijn.", "Gebruik een ISO-datum."] },
  "BR-CO-25": { fr: ["La date d’échéance doit être au format AAAA-MM-JJ.", "Laissez vide ou utilisez une date ISO."], nl: ["Vervaldatum moet JJJJ-MM-DD zijn.", "Laat leeg of gebruik een ISO-datum."] },
  "DATE-01": { fr: ["La date d’échéance précède la date d’émission.", "L’échéance ne peut pas précéder la date de facture."], nl: ["Vervaldatum ligt vóór de factuurdatum.", "De vervaldatum mag niet vóór de factuurdatum liggen."] },
  "PEPPOL-P0100": { fr: ["Le code de type de document {v} n’est pas pris en charge par ce convertisseur.", "Utilisez 380 pour une facture ou 381 pour une note de crédit."], nl: ["Documenttypecode {v} wordt niet ondersteund door deze omzetter.", "Gebruik 380 voor een factuur of 381 voor een creditnota."] },
  "CN-LINE-01": { fr: ["La note de crédit contient une ligne de quantité zéro.", "Les quantités d’une note de crédit doivent être non nulles."], nl: ["Creditnota bevat een regel met hoeveelheid nul.", "Hoeveelheden in een creditnota moeten ongelijk aan nul zijn."] },
  "BR-05": { fr: ["La devise doit être un code ISO de 3 lettres.", "Utilisez un code de devise ISO 4217."], nl: ["Munteenheid moet een ISO-code van 3 letters zijn.", "Gebruik een ISO 4217-muntcode."] },
  "PEPPOL-EN16931-R005": { fr: ["La devise de comptabilisation TVA doit différer de la devise de facture.", "Laissez-la vide ou utilisez une autre devise."], nl: ["Btw-boekhoudmunt moet verschillen van de factuurmunt.", "Laat leeg of gebruik een andere munteenheid."] },
  "BR-06": { fr: ["Le nom du vendeur est manquant.", "Ajoutez la raison sociale du vendeur."], nl: ["Naam van verkoper ontbreekt.", "Voeg de wettelijke naam van de verkoper toe."] },
  "BR-07": { fr: ["Le nom de l’acheteur est manquant.", "Ajoutez la raison sociale de l’acheteur."], nl: ["Naam van koper ontbreekt.", "Voeg de wettelijke naam van de koper toe."] },
  "BR-08": { fr: ["L’adresse postale du vendeur est incomplète.", "Indiquez rue, code postal et ville."], nl: ["Postadres van verkoper is onvolledig.", "Geef straat, postcode en stad op."] },
  "BR-10": { fr: ["L’adresse postale de l’acheteur est incomplète.", "Indiquez rue, code postal et ville."], nl: ["Postadres van koper is onvolledig.", "Geef straat, postcode en stad op."] },
  "BR-09": { fr: ["Le pays du {role} doit être un code ISO de 2 lettres.", "Par exemple BE."], nl: ["Land van {role} moet een ISO-code van 2 letters zijn.", "Bijvoorbeeld BE."] },
  "BR-11": { fr: ["Le pays du {role} doit être un code ISO de 2 lettres.", "Par exemple BE."], nl: ["Land van {role} moet een ISO-code van 2 letters zijn.", "Bijvoorbeeld BE."] },
  "BR-CO-09": { fr: ["Le numéro de TVA du {role} est manquant.", "Indiquez un identifiant TVA valide."], nl: ["Btw-nummer van {role} ontbreekt.", "Geef een geldig btw-identificatienummer op."] },
  "BR-CO-26": { fr: ["Le numéro de TVA du {role} est manquant.", "Indiquez un identifiant TVA valide."], nl: ["Btw-nummer van {role} ontbreekt.", "Geef een geldig btw-identificatienummer op."] },
  "VAT-01": { fr: ["La TVA du {role} ({v}) n’est pas un numéro de TVA belge de 10 chiffres.", "Utilisez BE suivi de 10 chiffres."], nl: ["Btw van {role} ({v}) is geen Belgisch btw-nummer van 10 cijfers.", "Gebruik BE gevolgd door 10 cijfers."] },
  "VAT-02": { fr: ["La TVA du {role} ({v}) échoue au contrôle modulo 97 belge.", "Corrigez le numéro de TVA/d’entreprise avant de générer le XML Peppol."], nl: ["Btw van {role} ({v}) voldoet niet aan de Belgische mod-97-controle.", "Corrigeer het btw-/ondernemingsnummer voordat u Peppol-XML genereert."] },
  "PEPPOL-EN16931-R003": { fr: ["La référence acheteur ou la référence de bon de commande est manquante.", "BT-10 (référence acheteur) ou BT-13 (bon de commande) est requis."], nl: ["Kopersreferentie of bestelbonreferentie ontbreekt.", "BT-10 (kopersreferentie) of BT-13 (bestelbon) is vereist."] },
  "BR-13": { fr: ["Le total de facture hors TVA est manquant ou invalide.", "Cette valeur doit découler des lignes et des remises/frais du document."], nl: ["Factuurtotaal excl. btw ontbreekt of is ongeldig.", "Deze waarde moet volgen uit de regels en documentkortingen/-toeslagen."] },
  "BR-14": { fr: ["Le total de facture TVA comprise est manquant ou invalide.", "Indiquez le total TVA issu de la ventilation TVA."], nl: ["Factuurtotaal incl. btw ontbreekt of is ongeldig.", "Geef het btw-totaal uit de btw-uitsplitsing op."] },
  "BR-15": { fr: ["Le montant dû est manquant ou invalide.", "Indiquez BT-115 après prépaiement et arrondi."], nl: ["Te betalen bedrag ontbreekt of is ongeldig.", "Geef BT-115 op na vooruitbetaling en afronding."] },
  "BR-16": { fr: ["Aucune ligne de facture trouvée.", "Une facture doit contenir au moins une ligne ; le générateur n’en inventera pas."], nl: ["Geen factuurregels gevonden.", "Een factuur moet minstens één regel bevatten; de generator verzint er geen."] },
  "LINE-01": { fr: ["La ligne {line} n’a pas de description.", "Indiquez le nom de l’article ou du service."], nl: ["Regel {line} heeft geen omschrijving.", "Geef de naam van het artikel of de dienst op."] },
  "LINE-02": { fr: ["La quantité de la ligne {line} est invalide.", "La quantité doit être supérieure à zéro."], nl: ["Hoeveelheid van regel {line} is ongeldig.", "Hoeveelheid moet groter zijn dan nul."] },
  "LINE-03": { fr: ["Le prix unitaire de la ligne {line} est invalide.", "Indiquez un prix unitaire non négatif."], nl: ["Eenheidsprijs van regel {line} is ongeldig.", "Geef een niet-negatieve eenheidsprijs op."] },
  "LINE-06": { fr: ["La quantité de base de la ligne {line} est invalide.", "La quantité de base du prix doit être supérieure à zéro."], nl: ["Basishoeveelheid van regel {line} is ongeldig.", "Prijsbasishoeveelheid moet groter zijn dan nul."] },
  "LINE-04": { fr: ["Le montant net de la ligne {line} est manquant ou invalide.", "Indiquez le montant de ligne hors TVA déclaré."], nl: ["Nettobedrag van regel {line} ontbreekt of is ongeldig.", "Geef het opgegeven regelbedrag excl. btw op."] },
  "BR-CO-11-LINE": { fr: ["Le montant de la ligne {line} ({a}) ne correspond pas à quantité × prix/base − remise + frais ({b}).", "Corrigez les données extraites au lieu de les recalculer silencieusement."], nl: ["Bedrag van regel {line} ({a}) komt niet overeen met hoeveelheid × prijs/basis − korting + toeslag ({b}).", "Corrigeer de geëxtraheerde regelgegevens in plaats van ze stilzwijgend te herberekenen."] },
  "LINE-05": { fr: ["Le taux de TVA de la ligne {line} est invalide.", "Utilisez un pourcentage de TVA valide."], nl: ["Btw-tarief van regel {line} is ongeldig.", "Gebruik een geldig btw-percentage."] },
  "LINE-07": { fr: ["Le code unité de la ligne {line} est manquant.", "Sélectionnez un code unité UN/ECE Rec 20."], nl: ["Eenheidscode van regel {line} ontbreekt.", "Selecteer een UN/ECE Rec 20-eenheidscode."] },
  "LINE-08": { fr: ["Le code unité {v} de la ligne {line} n’est pas dans l’ensemble local de codes courants.", "Vérifiez-le par rapport à la recommandation 20 de l’ONU/CEE avant envoi."], nl: ["Eenheidscode {v} van regel {line} zit niet in de lokale verzameling gangbare codes.", "Controleer ze tegen UN/ECE-aanbeveling 20 vóór verzending."] },
  "BR-52": { fr: ["Le taux de TVA de la remise du document est manquant.", "Chaque remise au niveau du document nécessite sa catégorie/son taux de TVA."], nl: ["Btw-tarief van documentkorting ontbreekt.", "Elke korting op documentniveau vereist een btw-categorie/-tarief."] },
  "BR-53": { fr: ["Le taux de TVA des frais du document est manquant.", "Chaque frais au niveau du document nécessite sa catégorie/son taux de TVA."], nl: ["Btw-tarief van documenttoeslag ontbreekt.", "Elke toeslag op documentniveau vereist een btw-categorie/-tarief."] },
  "BR-49": { fr: ["Le code du moyen de paiement est invalide.", "Utilisez un code Peppol comme 30 ou 58."], nl: ["Betalingsmiddelcode is ongeldig.", "Gebruik een Peppol-code zoals 30 of 58."] },
  "BR-50": { fr: ["Le compte de paiement est manquant pour le virement.", "Indiquez le compte financier / IBAN du vendeur bénéficiaire."], nl: ["Betaalrekening ontbreekt voor overschrijving.", "Geef de financiële rekening / IBAN van de verkoper op."] },
  "IBAN-01": { fr: ["L’IBAN belge est invalide.", "Vérifiez la clé de contrôle et les chiffres du compte avant envoi."], nl: ["Belgische IBAN is ongeldig.", "Controleer de controlesleutel en rekeningcijfers vóór verzending."] },
  "BR-CO-13": { fr: ["BT-109 vaut {a}, mais les lignes et la TVA produisent {b}.", "Le total hors TVA doit égaler les nets de ligne moins remises plus frais."], nl: ["BT-109 is {a}, maar regels en btw geven {b}.", "Totaal excl. btw moet gelijk zijn aan regelnetto’s min kortingen plus toeslagen."] },
  "BR-CO-14": { fr: ["BT-110 vaut {a}, mais la ventilation TVA produit {b}.", "Le total TVA doit égaler la somme des montants de TVA par catégorie."], nl: ["BT-110 is {a}, maar de btw-uitsplitsing geeft {b}.", "Btw-totaal moet gelijk zijn aan de som van de btw-bedragen per categorie."] },
  "BR-CO-16": { fr: ["BT-115 vaut {a}, mais le montant dû calculé est {b}.", "Montant dû = total TVA comprise − prépaiement + arrondi."], nl: ["BT-115 is {a}, maar het berekende te betalen bedrag is {b}.", "Te betalen = totaal incl. btw − vooruitbetaling + afronding."] },
  "FORMAT-CII": { fr: ["Ceci est un document ZUGFeRD / Factur-X (UN/CEFACT CII), pas un UBL Peppol.", "Peppol Suite contrôle uniquement l’UBL 2.1 Peppol BIS Billing 3.0 ; aucun contrôle UBL n’a donc été exécuté. ZUGFeRD 2.6 / Factur-X 1.10 s’applique dès le 4 janvier 2027 et reste rétrocompatible avec 2.5.2 — aucune action pour l’UBL Peppol belge. Pour valider ce fichier, utilisez un validateur ZUGFeRD/Factur-X ; pour l’envoyer sur Peppol, demandez la version UBL Peppol BIS 3.0 ou convertissez d’abord les données en UBL."], nl: ["Dit is een ZUGFeRD- / Factur-X-document (UN/CEFACT CII), geen Peppol-UBL.", "Peppol Suite controleert alleen Peppol BIS Billing 3.0 UBL 2.1; er zijn dus geen UBL-controles uitgevoerd. ZUGFeRD 2.6 / Factur-X 1.10 geldt vanaf 4 januari 2027 en blijft achterwaarts compatibel met 2.5.2 — geen actie nodig voor Belgische Peppol-UBL. Gebruik een ZUGFeRD-/Factur-X-validator om dit bestand te valideren; vraag voor verzending via Peppol de Peppol BIS 3.0 UBL-versie of converteer de factuurgegevens eerst naar UBL."] },
  "XML-00": { fr: ["Aucun XML fourni.", "Collez ou importez une facture UBL."], nl: ["Geen XML opgegeven.", "Plak of upload een UBL-factuur."] },
  "XML-01": { fr: ["Le XML n’est pas bien formé.", "Corrigez la syntaxe XML avant de vérifier les règles Peppol."], nl: ["XML is niet goed gevormd.", "Corrigeer de XML-syntaxis voordat u Peppol-regels controleert."] },
  "XML-02": { fr: ["L’élément racine n’est pas une facture/note de crédit UBL 2.1 prise en charge.", "Peppol BIS Billing 3.0 utilise la syntaxe UBL 2.1 Invoice ou CreditNote."], nl: ["Wortelelement is geen ondersteunde UBL 2.1-factuur/creditnota.", "Peppol BIS Billing 3.0 gebruikt UBL 2.1 Invoice- of CreditNote-syntaxis."] },
  "XML-AMT": { fr: ["PayableAmount n’est pas numérique.", "Utilisez un montant décimal."], nl: ["PayableAmount is niet numeriek.", "Gebruik een decimaal bedrag."] },
  "PEPPOL-EN16931-R004": { fr: ["CustomizationID n’est pas l’identifiant exact Peppol BIS Billing 3.0.", "Attendu : {v}"], nl: ["CustomizationID is niet de exacte Peppol BIS Billing 3.0-identificatie.", "Verwacht: {v}"] },
  "PEPPOL-EN16931-R001": { fr: ["ProfileID n’est pas l’identifiant de processus Billing 3.0 attendu.", "Attendu : {v}"], nl: ["ProfileID is niet de verwachte Billing 3.0-procesidentificatie.", "Verwacht: {v}"] },
  "PEPPOL-EN16931-R010/R020": { fr: ["Les adresses électroniques du vendeur et de l’acheteur ne sont pas toutes deux présentes comme points de terminaison belges 0208.", "Les deux parties nécessitent une adresse électronique valide."], nl: ["Elektronische adressen van verkoper en koper zijn niet beide aanwezig als Belgische 0208-eindpunten.", "Beide partijen hebben een geldig elektronisch adres nodig."] },
  "PEPPOL-COMMON-R062": { fr: ["Le numéro de TVA/d’entreprise belge {v} ne satisfait pas au contrôle R062 (format/modulo 97).", "Utilisez BE suivi d’un numéro d’entreprise de 10 chiffres commençant par 0 ou 1, sans espaces ni points, satisfaisant au modulo 97. Avertissement dans Peppol BIS Billing 3.1.0 (obligatoire le 22 février 2027), fatal en mai 2027."], nl: ["Belgisch btw-/ondernemingsnummer {v} voldoet niet aan de R062-controle (formaat/mod-97).", "Gebruik BE gevolgd door een ondernemingsnummer van 10 cijfers dat begint met 0 of 1, zonder spaties of punten, dat aan mod-97 voldoet. Waarschuwing in Peppol BIS Billing 3.1.0 (verplicht vanaf 22 februari 2027), fataal in mei 2027."] },
  "BR-CO-09/GR-R-003": { fr: ["Le numéro de TVA grec {v} tombe sur le conflit EL/GR connu de Peppol BIS Billing 3.1.0.", "Laissez le préfixe grec exactement tel qu’enregistré — ne réécrivez pas EL en GR ni GR en EL. Dans la 3.1.0 (obligatoire le 22 février 2027), BR-CO-09 n’accepte plus EL alors que la règle grecque GR-R-003 exige toujours EL pour un vendeur grec : la facture est refusée dans les deux cas jusqu’à la correction préparée par OpenPeppol. Demandez à votre Access Point ce qu’il compte faire."], nl: ["Grieks btw-nummer {v} botst op het bekende EL/GR-conflict in Peppol BIS Billing 3.1.0.", "Laat het Griekse voorvoegsel exact zoals geregistreerd — herschrijf EL niet naar GR of GR naar EL. In 3.1.0 (verplicht vanaf 22 februari 2027) aanvaardt BR-CO-09 EL niet meer, terwijl de Griekse regel GR-R-003 EL nog vereist voor een Griekse verkoper: de factuur wordt hoe dan ook geweigerd tot de voorbereide OpenPeppol-correctie er is. Vraag uw Access Point wat het van plan is."] },
  "PEPPOL-EN16931-R008": { fr: ["Le XML contient un élément vide.", "Peppol BIS interdit les éléments XML vides."], nl: ["XML bevat een leeg element.", "Peppol BIS verbiedt lege XML-elementen."] },
};

// Hints for the `XML-<Tag>` "missing element" issues from the UBL checker.
const XML_TAG_HINTS: Record<string, { fr: string; nl: string }> = {
  CustomizationID: { fr: "Doit identifier EN16931 + Peppol BIS Billing 3.0.", nl: "Moet EN16931 + Peppol BIS Billing 3.0 identificeren." },
  ProfileID: { fr: "Profil de facturation Peppol 01:1.0.", nl: "Peppol-facturatieprofiel 01:1.0." },
  ID: { fr: "Numéro de facture (BT-1).", nl: "Factuurnummer (BT-1)." },
  IssueDate: { fr: "Date d’émission de la facture (BT-2).", nl: "Factuurdatum (BT-2)." },
  InvoiceTypeCode: { fr: "Code de type de facture (BT-3).", nl: "Factuurtypecode (BT-3)." },
  CreditNoteTypeCode: { fr: "Code de type de facture (BT-3).", nl: "Factuurtypecode (BT-3)." },
  DocumentCurrencyCode: { fr: "Code de devise de facture (BT-5).", nl: "Factuurmuntcode (BT-5)." },
  AccountingSupplierParty: { fr: "La partie vendeur est requise.", nl: "Verkoperspartij is vereist." },
  AccountingCustomerParty: { fr: "La partie acheteur est requise.", nl: "Koperspartij is vereist." },
  TaxTotal: { fr: "Le total TVA et la ventilation par catégorie sont requis.", nl: "Btw-totaal en uitsplitsing per categorie zijn vereist." },
  LegalMonetaryTotal: { fr: "Les totaux monétaires sont requis.", nl: "Monetaire totalen zijn vereist." },
  PayableAmount: { fr: "Montant dû (BT-115).", nl: "Te betalen bedrag (BT-115)." },
};

function fill(template: string, issue: ValidationIssue, lang: "fr" | "nl"): string {
  const line = issue.message.match(/^Line (\d+)/)?.[1] ?? "";
  const roleWord = /^(seller|buyer)\b/i.test(issue.message)
    ? issue.message.toLowerCase().startsWith("seller")
      ? lang === "fr" ? "vendeur" : "verkoper"
      : lang === "fr" ? "acheteur" : "koper"
    : "";
  const amounts = [...issue.message.matchAll(/-?\d+\.\d{2}/g)].map((m) => m[0].replace(".", ","));
  const value =
    issue.message.match(/(?:document type code|unit code|identifier) (\S+)/i)?.[1] ??
    issue.message.match(/VAT (\S+) (?:is not|fails)/)?.[1] ??
    issue.message.match(/VAT number (\S+)/)?.[1] ??
    issue.message.match(/enterprise number (\S+)/)?.[1] ??
    issue.hint.match(/^Expected (\S+)$/)?.[1] ??
    "";
  return template
    .replaceAll("{line}", line)
    .replaceAll("{role}", roleWord)
    .replaceAll("{a}", amounts[0] ?? "")
    .replaceAll("{b}", amounts[1] ?? "")
    .replaceAll("{v}", value);
}

function localizeIssue(issue: ValidationIssue, lang: Lang): { message: string; hint: string } {
  if (lang === "en") return issue;
  // PEPPOL-COMMON-R043 covers seller, buyer and bare 0208-identifier variants.
  if (issue.code === "PEPPOL-COMMON-R043") {
    const variant = /^Seller\b/.test(issue.message)
      ? { fr: ["Le numéro d’entreprise belge du vendeur est invalide.", "L’identifiant 0208 doit compter 10 chiffres et satisfaire la règle belge modulo 97."], nl: ["Belgisch ondernemingsnummer van verkoper is ongeldig.", "De 0208-identificatie moet 10 cijfers tellen en aan de Belgische mod-97-regel voldoen."] }
      : /^Buyer\b/.test(issue.message)
        ? { fr: ["Le numéro d’entreprise belge de l’acheteur est invalide.", "L’identifiant 0208 doit compter 10 chiffres et satisfaire la règle belge modulo 97."], nl: ["Belgisch ondernemingsnummer van koper is ongeldig.", "De 0208-identificatie moet 10 cijfers tellen en aan de Belgische mod-97-regel voldoen."] }
        : { fr: ["L’identifiant belge 0208 {v} échoue au contrôle modulo 97.", "Corrigez le numéro d’entreprise."], nl: ["Belgische 0208-identificatie {v} voldoet niet aan de mod-97-controle.", "Corrigeer het ondernemingsnummer."] };
    const [message, hint] = variant[lang];
    return { message: fill(message, issue, lang), hint: fill(hint, issue, lang) };
  }
  if (issue.code.startsWith("XML-") && XML_TAG_HINTS[issue.code.slice(4)]) {
    const tag = issue.code.slice(4);
    return {
      message: lang === "fr" ? `${tag} manquant.` : `${tag} ontbreekt.`,
      hint: XML_TAG_HINTS[tag][lang],
    };
  }
  const copy = ISSUE_COPY[issue.code];
  if (!copy) return issue;
  const [message] = copy[lang];
  let [, hint] = copy[lang];
  // Variants that share a code but carry a different hint in the core.
  if (issue.code === "LINE-02" && /non-zero/.test(issue.hint)) {
    hint = lang === "fr" ? "La quantité d’une note de crédit doit être non nulle." : "Hoeveelheid in een creditnota moet ongelijk aan nul zijn.";
  }
  if (issue.code === "PEPPOL-EN16931-R003" && issue.hint.includes("cbc:")) {
    hint = lang === "fr" ? "Indiquez cbc:BuyerReference ou cac:OrderReference/cbc:ID." : "Geef cbc:BuyerReference of cac:OrderReference/cbc:ID op.";
  }
  return { message: fill(message, issue, lang), hint: fill(hint, issue, lang) };
}

export function IssuesList({ result, lang }: { result: ValidationResult; lang: Lang }) {
  if (result.ok && result.issues.length === 0) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-border bg-accent-soft p-3 text-sm text-accent">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
        {t(lang, "no_issues")}
      </div>
    );
  }
  return (
    <ul className="grid gap-2">
      {result.issues.map((issue) => {
        const localized = localizeIssue(issue, lang);
        return (
          <li
            key={issue.code + issue.message}
            className="rounded-xl border border-border bg-elevated p-3"
          >
            <div className="flex items-start gap-2">
              {issue.severity === "error" ? (
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" />
              ) : (
                <Info className="mt-0.5 size-4 shrink-0 text-warn" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium [overflow-wrap:anywhere]">
                  {issue.code}: {localized.message}
                </p>
                <p className="mt-1 text-xs text-muted [overflow-wrap:anywhere]">{localized.hint}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
