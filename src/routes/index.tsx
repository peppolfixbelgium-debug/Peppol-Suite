import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, FileCheck2, FileText, Lock, ShieldOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HomeInvoiceJourney } from "@/components/home-invoice-journey";
import { PRICING } from "@/lib/peppol/pricing";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: Home });
type BillingInterval = "month" | "year";

function Home() {
  const lang = usePrefs((s) => s.lang);
  const [interval, setInterval] = useState<BillingInterval>("year");
  const [spine, setSpine] = useState(1);
  const [workTab, setWorkTab] = useState<"convert"|"validate"|"pricing">("convert");
  const copy = {
    en: { monthly: "Monthly", annual: "Annual", save: "Save 16.7%", saveYear: "Save", effective: "effective / month", year: "year", month: "month", billingPeriod: "Billing period", popular: "Popular" },
    fr: { monthly: "Mensuel", annual: "Annuel", save: "Économisez 16,7 %", saveYear: "Économisez", effective: "effectif / mois", year: "an", month: "mois", billingPeriod: "Période de facturation", popular: "Populaire" },
    nl: { monthly: "Maandelijks", annual: "Jaarlijks", save: "Bespaar 16,7%", saveYear: "Bespaar", effective: "effectief / maand", year: "jaar", month: "maand", billingPeriod: "Facturatieperiode", popular: "Populair" },
  } as const;
  const visualCopy = {
    en: { invoice: "Invoice.pdf", standard: "Peppol BIS 3.0", valid: "Valid UBL 2.1", builtFor: "Built for European businesses", assurance: "Compliant · Connected · Confident", pdfLabel: "PDF document", ready: "Ready", extract: "Extract", validate: "Validate", due: "Amount due", consulting: "Consulting", support: "Project support", vat: "VAT 21%", demo: "DEMO", amountConsulting: "€480.00", amountSupport: "€160.00", amountVat: "€134.40", amountDue: "€774.40", chipVat: "VAT BE 0734.123.456" },
    fr: { invoice: "Facture.pdf", standard: "Peppol BIS 3.0", valid: "UBL 2.1 valide", builtFor: "Conçu pour les entreprises européennes", assurance: "Conforme · Connecté · En confiance", pdfLabel: "Document PDF", ready: "Prêt", extract: "Extraire", validate: "Valider", due: "Montant dû", consulting: "Conseil", support: "Assistance projet", vat: "TVA 21 %", demo: "DÉMO", amountConsulting: "480,00 €", amountSupport: "160,00 €", amountVat: "134,40 €", amountDue: "774,40 €", chipVat: "TVA BE 0734.123.456" },
    nl: { invoice: "Factuur.pdf", standard: "Peppol BIS 3.0", valid: "Geldige UBL 2.1", builtFor: "Gebouwd voor Europese bedrijven", assurance: "Conform · Verbonden · Vertrouwd", pdfLabel: "PDF-document", ready: "Gereed", extract: "Extraheren", validate: "Valideren", due: "Te betalen", consulting: "Advies", support: "Projecthulp", vat: "Btw 21%", demo: "DEMO", amountConsulting: "€ 480,00", amountSupport: "€ 160,00", amountVat: "€ 134,40", amountDue: "€ 774,40", chipVat: "Btw BE 0734.123.456" },
  } as const;
  const unitsNote = {
    en: "Cost, plainly: 1 document unit = 1 invoice XML prepared. Uploading, reviewing, validating, copying and downloading cost nothing, and the sample is always free. Bulk ZIP has its own separate allowance. Prices in EUR; VAT treatment is confirmed before billing opens — no payment today.",
    fr: "Le coût, simplement : 1 unité de document = 1 XML de facture préparé. Importer, vérifier, valider, copier et télécharger ne coûtent rien, et l'exemple est toujours gratuit. Le lot ZIP a sa propre allocation séparée. Prix en EUR ; le traitement de la TVA sera confirmé avant l'ouverture de la facturation — aucun paiement aujourd'hui.",
    nl: "Kosten, eenvoudig: 1 documenteenheid = 1 voorbereide factuur-XML. Uploaden, controleren, valideren, kopiëren en downloaden kosten niets, en het voorbeeld is altijd gratis. Bulk-ZIP heeft een eigen aparte toelage. Prijzen in EUR; de btw-behandeling wordt bevestigd vóór facturatie opent — vandaag geen betaling.",
  } as const;

  const proof = {
    en: { live:"LIVE PROOF", kicker:"Proof Atelier · Belgium B2B mandate 1 Jan 2026", h1a:"One invoice,", h1b:"proven", h1c:"before it travels.", sub:"Drop a PDF, watch every field proven against Peppol BIS 3.0, download valid UBL 2.1 for your own Access Point. The PDF never leaves your browser — and we are not a certified Access Point, so we never send it for you.", ticks:["VAT reconciled","Endpoint 0208 checked","IBAN verified","Valid UBL 2.1 out"], stats:[["€774.40","payable amount, proven on the card"],["0208","Belgian endpoint scheme checked"],["21%","VAT reconciled line by line"],["4","BIS checks lit before handoff"]], spineTitle:"Proven, step by step.", spineLede:"Tap a step — the card above is the same journey, alive.", steps:[["Drop the PDF","It never leaves your browser. Fields are read locally, nothing is uploaded."],["Prove every field","VAT, endpoint, totals and IBAN are checked against Peppol BIS 3.0 rules."],["Hand to your AP","Download valid UBL 2.1 XML and send it through your own Access Point. We prepare — APs deliver."]], workTitle:"The atelier, open.", workLede:"Convert, validate, or see pricing — payments are not open yet, and we say so plainly.", tabs:{convert:"Convert",validate:"Validate",pricing:"Pricing"}, convertT:"PDF in. Valid UBL out.", convertD:"Open the converter, drop an invoice, review every field before anything is prepared.", convertC:"Open converter", validateT:"Check any UBL against BIS 3.0.", validateD:"Paste XML and get plain-language issues — including a clear message for ZUGFeRD/Factur-X files.", validateC:"Open validator", pricingT:"Honest pricing, not open yet.", pricingD:"Plans are shown below. No payment today — billing opens only when everything behind it is ready.", pricingC:"See plans" },
    fr: { live:"PREUVE EN DIRECT", kicker:"Proof Atelier · mandat B2B belge 1er janv. 2026", h1a:"Une facture,", h1b:"prouvée", h1c:"avant de voyager.", sub:"Déposez un PDF, regardez chaque champ prouvé selon Peppol BIS 3.0, téléchargez un UBL 2.1 valide pour votre propre point d'accès. Le PDF ne quitte jamais votre navigateur — et nous ne sommes pas un point d'accès certifié, nous ne l'envoyons donc jamais à votre place.", ticks:["TVA rapprochée","Endpoint 0208 vérifié","IBAN vérifié","UBL 2.1 valide"], stats:[["774,40 €","montant payable, prouvé sur la carte"],["0208","schéma d'endpoint belge vérifié"],["21 %","TVA rapprochée ligne par ligne"],["4","contrôles BIS avant remise"]], spineTitle:"Prouvé, étape par étape.", spineLede:"Touchez une étape — la carte ci-dessus est le même parcours, en direct.", steps:[["Déposez le PDF","Il ne quitte jamais votre navigateur. Les champs sont lus localement, rien n'est envoyé."],["Prouvez chaque champ","TVA, endpoint, totaux et IBAN sont vérifiés selon les règles Peppol BIS 3.0."],["Remettez à votre AP","Téléchargez un XML UBL 2.1 valide et envoyez-le via votre propre point d'accès. Nous préparons — les AP livrent."]], workTitle:"L'atelier, ouvert.", workLede:"Convertissez, validez ou voyez les prix — les paiements ne sont pas encore ouverts, et nous le disons clairement.", tabs:{convert:"Convertir",validate:"Valider",pricing:"Tarifs"}, convertT:"PDF entrant. UBL valide sortant.", convertD:"Ouvrez le convertisseur, déposez une facture, vérifiez chaque champ avant toute préparation.", convertC:"Ouvrir le convertisseur", validateT:"Vérifiez tout UBL selon BIS 3.0.", validateD:"Collez du XML et recevez des problèmes en langage clair — y compris un message clair pour ZUGFeRD/Factur-X.", validateC:"Ouvrir le validateur", pricingT:"Des prix honnêtes, pas encore ouverts.", pricingD:"Les formules sont ci-dessous. Aucun paiement aujourd'hui — la facturation ouvrira quand tout sera prêt.", pricingC:"Voir les formules" },
    nl: { live:"LIVE BEWIJS", kicker:"Proof Atelier · Belgische B2B-verplichting 1 jan 2026", h1a:"Eén factuur,", h1b:"bewezen", h1c:"vóór ze reist.", sub:"Sleep een pdf erin, zie elk veld bewezen volgens Peppol BIS 3.0 en download geldige UBL 2.1 voor uw eigen Access Point. De pdf verlaat uw browser nooit — en wij zijn geen gecertificeerd Access Point, dus wij versturen ze nooit voor u.", ticks:["Btw afgestemd","Endpoint 0208 gecontroleerd","IBAN geverifieerd","Geldige UBL 2.1"], stats:[["€ 774,40","te betalen bedrag, bewezen op de kaart"],["0208","Belgisch endpointschema gecontroleerd"],["21%","btw regel per regel afgestemd"],["4","BIS-controles vóór overdracht"]], spineTitle:"Bewezen, stap voor stap.", spineLede:"Tik op een stap — de kaart hierboven is dezelfde reis, levend.", steps:[["Sleep de pdf erin","Hij verlaat uw browser nooit. Velden worden lokaal gelezen, niets wordt geüpload."],["Bewijs elk veld","Btw, endpoint, totalen en IBAN worden gecontroleerd volgens Peppol BIS 3.0."],["Geef aan uw AP","Download geldige UBL 2.1 XML en verstuur via uw eigen Access Point. Wij bereiden voor — AP's leveren."]], workTitle:"Het atelier, open.", workLede:"Converteer, valideer of bekijk prijzen — betalingen zijn nog niet open, en dat zeggen we eerlijk.", tabs:{convert:"Converteren",validate:"Valideren",pricing:"Prijzen"}, convertT:"Pdf erin. Geldige UBL eruit.", convertD:"Open de converter, sleep een factuur erin en controleer elk veld vóór er iets wordt voorbereid.", convertC:"Open converter", validateT:"Controleer elke UBL volgens BIS 3.0.", validateD:"Plak XML en krijg problemen in klare taal — inclusief een duidelijke melding voor ZUGFeRD/Factur-X.", validateC:"Open validator", pricingT:"Eerlijke prijzen, nog niet open.", pricingD:"De plannen staan hieronder. Vandaag geen betaling — facturatie opent pas als alles erachter klaar is.", pricingC:"Bekijk plannen" },
  } as const;
  const pf = proof[lang];
  const visual = visualCopy[lang];
  const locale = { en: "en-GB", fr: "fr-BE", nl: "nl-BE" }[lang];
  const money = (value: number, digits = 0) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  return (
    <main>
      <section className="home-hero proof-atelier border-b border-border">
        <div className="home-hero-content mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:pb-20 sm:pt-20 md:grid-cols-[1.02fr_.98fr] md:gap-8 xl:grid-cols-[1.05fr_.95fr] xl:gap-14">
          <div className="min-w-0">
            <p className="proof-kicker"><span className="proof-kicker-dot" aria-hidden="true" />{pf.kicker}</p>
            <h1 className="proof-h1 mt-5 max-w-3xl break-words font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">{pf.h1a} <em>{pf.h1b}</em> {pf.h1c}</h1>
            <p className="mt-6 max-w-2xl text-base text-muted sm:text-lg">{pf.sub}</p>
            <ul className="proof-ticks" aria-label={pf.live}>{pf.ticks.map((tick) => <li key={tick}><CheckCircle2 className="size-4" aria-hidden="true" />{tick}</li>)}</ul>
            <div className="home-hero-cta mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><Button asChild size="lg"><Link to="/converter">{t(lang, "hero_cta")}<ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline" size="lg"><Link to="/converter" search={{ sample: true }}>{t(lang, "hero_sample")}</Link></Button></div>
            <div className="hero-mobile-visual hv-mobile-strip mt-7" aria-hidden="true">
              <div className="hero-mobile-file-icon hv-mobile-icon"><FileText className="size-5" /></div>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{visual.invoice}</p><p className="mt-0.5 text-[11px] text-muted">{visual.pdfLabel}</p></div>
              <span className="hv-mobile-flow"><i /><i /><i /></span>
              <ArrowRight className="hv-mobile-arrow size-4 shrink-0 text-muted" />
              <div className="hero-mobile-xml-icon hv-mobile-icon hv-mobile-icon-xml"><FileCheck2 className="size-5" /></div>
              <div className="hidden min-w-0 sm:block"><p className="truncate text-xs font-semibold">{visual.standard}</p><p className="mt-0.5 text-[11px] text-muted">{visual.valid}</p></div>
              <span className="hero-mobile-status hv-mobile-check hidden sm:inline-flex"><CheckCircle2 className="size-3.5" />{visual.ready}</span>
            </div>
            <p className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-elevated/80 px-3 py-1.5 text-xs text-muted"><Lock className="size-3.5 shrink-0" />{t(lang, "privacy_chip")}</p>
          </div>
          <div className="home-workspace-preview hv-shell proof-stage relative overflow-visible rounded-[28px]"><span className="proof-live-tag" aria-hidden="true">{pf.live} <b>●</b></span>
            <HomeInvoiceJourney
              visual={visual}
              documentClassName="home-document-preview"
              xmlClassName="home-xml-preview"
              stamp={<span className="home-document-stamp">{visual.demo}</span>}
            />
          </div>
        </div>
      </section>

      <section className="proof-strip mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-10 lg:grid-cols-4" aria-label={pf.live}>
        {pf.stats.map(([v,d]) => <div key={d} className="proof-stat"><b>{v}</b><p>{d}</p></div>)}
      </section>
      <section className="proof-spine mx-auto max-w-6xl px-4 pb-14">
        <h2 className="font-display text-3xl tracking-tight sm:text-4xl">{pf.spineTitle}</h2>
        <p className="mt-2 text-muted">{pf.spineLede}</p>
        <div className="mt-6 grid gap-3 md:grid-cols-3" role="tablist" aria-label={pf.spineTitle}>
          {pf.steps.map(([title,desc],i) => <button key={title} type="button" role="tab" aria-selected={spine===i} onClick={() => setSpine(i)} className={cn("proof-stepcard", spine===i && "is-on")}><span className="proof-step-no">{String(i+1).padStart(2,"0")}</span><h3>{title}</h3><p>{desc}</p></button>)}
        </div>
      </section>
      <section className="proof-work mx-auto max-w-6xl px-4 pb-16">
        <div className="proof-work-card">
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">{pf.workTitle}</h2>
          <p className="mt-2 max-w-2xl text-muted">{pf.workLede}</p>
          <div className="proof-tabs mt-6" role="tablist" aria-label={pf.workTitle}>
            {(["convert","validate","pricing"] as const).map((tab) => <button key={tab} type="button" role="tab" aria-selected={workTab===tab} onClick={() => setWorkTab(tab)} className={cn("proof-tab", workTab===tab && "is-on")}>{pf.tabs[tab]}</button>)}
          </div>
          <div key={workTab} className="proof-panel" role="tabpanel">
            {workTab==="convert" && <><h3>{pf.convertT}</h3><p>{pf.convertD}</p><Button asChild size="lg"><Link to="/converter">{pf.convertC}<ArrowRight className="size-4" /></Link></Button></>}
            {workTab==="validate" && <><h3>{pf.validateT}</h3><p>{pf.validateD}</p><Button asChild size="lg"><Link to="/validate">{pf.validateC}<ArrowRight className="size-4" /></Link></Button></>}
            {workTab==="pricing" && <><h3>{pf.pricingT}</h3><p>{pf.pricingD}</p><Button asChild size="lg" variant="outline"><Link to="/pricing">{pf.pricingC}<ArrowRight className="size-4" /></Link></Button></>}
          </div>
        </div>
      </section>
      <section className="home-trust-section border-y border-border bg-surface"><div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 xl:grid-cols-2"><div><h2 className="font-display text-3xl tracking-tight">{t(lang, "honest_title")}</h2><p className="mt-4 text-muted">{t(lang, "honest_is")}</p><p className="mt-4 flex items-start gap-2 text-muted"><ShieldOff className="mt-1 size-4 shrink-0 text-accent" />{t(lang, "honest_isnot")}</p></div><div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">{[{ t: "how_1_t", d: "how_1" },{ t: "how_2_t", d: "how_2" },{ t: "how_3_t", d: "how_3" }].map((item, i) => <div key={item.t} className="home-how-step rounded-xl border border-border bg-elevated p-4"><p className="home-how-step-number">{String(i + 1).padStart(2, "0")}</p><h3 className="mt-1 font-medium">{t(lang, item.t as "how_1_t")}</h3><p className="mt-1 text-sm text-muted">{t(lang, item.d as "how_1")}</p></div>)}</div></div></section>
      <section className="home-mandate-section mx-auto max-w-6xl px-4 py-16"><h2 className="font-display text-3xl tracking-tight">{t(lang, "mandate_title")}</h2><p className="mt-4 max-w-3xl text-muted">{t(lang, "mandate_body")}</p></section>
      <section className="home-pricing-section border-t border-border bg-surface"><div className="mx-auto max-w-6xl px-4 py-16"><h2 className="font-display text-3xl tracking-tight">{t(lang, "pricing_title")}</h2><p className="mt-2 text-muted">{t(lang, "pricing_sub")}</p>
        <div className="pricing-interval-toggle mx-auto mt-6 flex w-fit max-w-full" aria-label={copy[lang].billingPeriod}>{(["month", "year"] as const).map((value) => <button key={value} type="button" aria-pressed={interval === value} onClick={() => setInterval(value)} className={cn("pricing-interval-option", interval === value && "is-active")}>{value === "month" ? copy[lang].monthly : copy[lang].annual}{value === "year" && <span className="ml-2 text-xs">{copy[lang].save}</span>}</button>)}</div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{PRICING.tiers.map((tier) => { const localized = tier.localized[lang]; const annualSaving = money(tier.price * 12 - tier.annualPrice, 2); const annualEffective = money(tier.annualPrice / 12, 2); const displayPrice = tier.price === 0 ? null : interval === "year" ? tier.annualPrice : tier.price; const loginPath = tier.id === "free" ? "/converter" : `/login?plan=${tier.id}&interval=${interval}`; return <div key={tier.id} className={cn("flex flex-col rounded-2xl border bg-elevated p-5", tier.popular ? "border-accent" : "border-border")}><div className="flex items-baseline justify-between"><h3 className="font-medium">{localized.name}</h3>{tier.popular ? <span className="text-xs text-accent">{copy[lang].popular}</span> : null}</div><p className="mt-3 font-display text-3xl">{tier.price === 0 ? money(0) : <>{money(displayPrice ?? 0, Number.isInteger(displayPrice) ? 0 : 2)}<span className="text-base font-normal"> / {interval === "year" ? copy[lang].year : copy[lang].month}</span></>}</p><p className="mt-1 text-sm text-muted">{tier.invoices} {t(lang, "pricing_invoices")}</p>{tier.price > 0 && interval === "year" && <div className="mt-2 rounded-lg border border-accent/40 bg-accent/5 px-3 py-2"><p className="font-medium">{copy[lang].save} · {copy[lang].saveYear} {annualSaving}/{copy[lang].year}</p><p className="text-sm text-muted">{annualEffective} {copy[lang].effective}</p></div>}{tier.price > 0 && interval === "month" && <p className="mt-2 text-sm text-muted">{money(tier.annualPrice)} / {copy[lang].year} — {copy[lang].save}</p>}<ul className="mt-4 flex-1 space-y-2 text-sm text-muted">{localized.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><Button asChild className="mt-5 w-full whitespace-normal text-center" variant={tier.id === "free" ? "default" : "outline"}><a href={loginPath}>{localized.cta}</a></Button></div>; })}</div><p className="pricing-units-note" role="note">{unitsNote[lang]}</p>
      </div></section>
      <section className="mx-auto max-w-6xl px-4 py-16"><h2 className="font-display text-3xl tracking-tight">{t(lang, "faq_title")}</h2><div className="mt-8 grid gap-4 md:grid-cols-2">{([["faq_1_q", "faq_1_a"],["faq_2_q", "faq_2_a"],["faq_3_q", "faq_3_a"],["faq_4_q", "faq_4_a"]] as const).map(([q, a]) => <div key={q} className="rounded-xl border border-border bg-elevated p-5"><h3 className="flex items-start gap-2 font-medium"><FileCheck2 className="mt-0.5 size-4 text-accent" />{t(lang, q)}</h3><p className="mt-2 text-sm text-muted">{t(lang, a)}</p></div>)}</div></section>
    </main>
  );
}
