import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, FileCheck2, FileText, Lock, ShieldOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PRICING } from "@/lib/peppol/pricing";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: Home });
type BillingInterval = "month" | "year";

function Home() {
  const lang = usePrefs((s) => s.lang);
  const [interval, setInterval] = useState<BillingInterval>("year");
  const copy = {
    en: { monthly: "Monthly", annual: "Annual", save: "Save 16.7%", saveYear: "Save", effective: "effective / month", year: "year", month: "month", billingPeriod: "Billing period", popular: "Popular" },
    fr: { monthly: "Mensuel", annual: "Annuel", save: "Économisez 16,7 %", saveYear: "Économisez", effective: "effectif / mois", year: "an", month: "mois", billingPeriod: "Période de facturation", popular: "Populaire" },
    nl: { monthly: "Maandelijks", annual: "Jaarlijks", save: "Bespaar 16,7%", saveYear: "Bespaar", effective: "effectief / maand", year: "jaar", month: "maand", billingPeriod: "Facturatieperiode", popular: "Populair" },
  } as const;
  const visualCopy = {
    en: { invoice: "Invoice.pdf", standard: "Peppol BIS 3.0", valid: "Valid UBL 2.1", builtFor: "Built for European businesses", assurance: "Compliant · Connected · Confident", pdfLabel: "PDF document", ready: "Ready" },
    fr: { invoice: "Facture.pdf", standard: "Peppol BIS 3.0", valid: "UBL 2.1 valide", builtFor: "Conçu pour les entreprises européennes", assurance: "Conforme · Connecté · En confiance", pdfLabel: "Document PDF", ready: "Prêt" },
    nl: { invoice: "Factuur.pdf", standard: "Peppol BIS 3.0", valid: "Geldige UBL 2.1", builtFor: "Gebouwd voor Europese bedrijven", assurance: "Conform · Verbonden · Vertrouwd", pdfLabel: "PDF-document", ready: "Gereed" },
  } as const;
  const visual = visualCopy[lang];
  return (
    <main>
      <section className="home-hero border-b border-border">
        <div className="home-hero-content mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:pb-20 sm:pt-20 xl:grid-cols-[1.05fr_.95fr] xl:gap-14">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">{t(lang, "hero_kicker")}</p>
            <h1 className="mt-4 max-w-3xl break-words font-display text-4xl leading-[1.06] tracking-tight sm:text-5xl xl:text-6xl">{t(lang, "hero_title")}</h1>
            <p className="mt-6 max-w-2xl text-base text-muted sm:text-lg">{t(lang, "hero_sub")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><Button asChild size="lg"><Link to="/converter">{t(lang, "hero_cta")}<ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline" size="lg"><Link to="/converter" search={{ sample: true }}>{t(lang, "hero_sample")}</Link></Button><Button asChild variant="ghost" size="lg"><Link to="/validate">{t(lang, "hero_validate")}</Link></Button></div>
            <div className="hero-mobile-visual mt-7" aria-label={`${visual.invoice} to ${visual.standard}`}>
              <div className="hero-mobile-file-icon"><FileText className="size-5" /></div>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{visual.invoice}</p><p className="mt-0.5 text-[11px] text-muted">{visual.pdfLabel}</p></div>
              <ArrowRight className="size-4 shrink-0 text-muted" />
              <div className="hero-mobile-xml-icon"><FileCheck2 className="size-5" /></div>
              <div className="hidden min-w-0 sm:block"><p className="truncate text-xs font-semibold">{visual.standard}</p><p className="mt-0.5 text-[11px] text-muted">{visual.valid}</p></div>
              <span className="hero-mobile-status hidden sm:inline-flex"><CheckCircle2 className="size-3.5" />{visual.ready}</span>
            </div>
            <p className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-elevated/80 px-3 py-1.5 text-xs text-muted"><Lock className="size-3.5 shrink-0" />{t(lang, "privacy_chip")}</p>
          </div>
          <div className="home-workspace-preview relative hidden min-h-[420px] overflow-hidden rounded-[28px] p-4 xl:block">
            <div className="home-workspace-topbar">
              <div className="home-workspace-window-dots"><i /><i /><i /></div>
              <div className="home-workspace-topbar-title"><span className="home-brand-glyph">P</span><span>{visual.builtFor}</span></div>
              <span className="home-workspace-live"><i />{visual.ready}</span>
            </div>
            <div className="home-workspace-body">
              <div className="home-document-preview">
                <div className="home-document-head">
                  <div className="home-document-brand"><span className="home-document-brand-mark">N</span><span><b>NORTHLINE STUDIO</b><small>INVOICE / BE-2026-0148</small></span></div>
                  <span className="home-document-stamp">DEMO</span>
                </div>
                <div className="home-document-parties"><div><small>FROM</small><b>Northline Studio BV</b><span>Antwerp, Belgium</span><span>VAT BE 0734.123.456</span></div><div><small>BILL TO</small><b>Example Customer BV</b><span>Leuven, Belgium</span><span>VAT BE 0688.321.654</span></div></div>
                <div className="home-document-table"><div className="home-document-table-head"><span>DESCRIPTION</span><span>QTY</span><span>AMOUNT</span></div><div><span>Consulting services</span><span>4 h</span><b>€ 480.00</b></div><div><span>Project support</span><span>2 h</span><b>€ 160.00</b></div></div>
                <div className="home-document-total"><span>Amount due</span><strong>€ 774.40</strong></div>
                <div className="home-document-meta"><span>Payment terms · 30 days</span><span>EUR · BE</span></div>
              </div>
              <div className="home-conversion-connector"><span><ArrowRight className="size-4" /></span><small>UBL</small></div>
              <div className="home-xml-preview">
                <div className="home-xml-header"><div><FileCheck2 className="size-4" /><span>{visual.standard}</span></div><span className="home-xml-version">2.1</span></div>
                <div className="home-xml-code" aria-label="Example UBL XML">
                  <div><em>01</em><span className="xml-punc">&lt;</span><b>Invoice</b><span className="xml-punc">&gt;</span></div>
                  <div><em>02</em><span className="xml-indent">&nbsp;</span><span className="xml-punc">&lt;</span><b>cbc:ID</b><span className="xml-punc">&gt;</span>BE-0148<span className="xml-punc">&lt;/</span><b>cbc:ID</b><span className="xml-punc">&gt;</span></div>
                  <div><em>03</em><span className="xml-indent">&nbsp;</span><span className="xml-punc">&lt;</span><b>cbc:IssueDate</b><span className="xml-punc">&gt;</span>2026-10-16<span className="xml-punc">&lt;/</span><b>cbc:IssueDate</b><span className="xml-punc">&gt;</span></div>
                  <div><em>04</em><span className="xml-indent">&nbsp;</span><span className="xml-punc">&lt;</span><b>cac:AccountingSupplierParty</b><span className="xml-punc">&gt;</span></div>
                  <div><em>05</em><span className="xml-indent">&nbsp;&nbsp;</span><span className="xml-punc">&lt;</span><b>cbc:EndpointID</b><span className="xml-punc">&gt;</span>0208:0734123456</div>
                  <div><em>06</em><span className="xml-indent">&nbsp;&nbsp;</span><span className="xml-punc">&lt;</span><b>cbc:CompanyID</b><span className="xml-punc">&gt;</span>BE0734123456</div>
                  <div><em>07</em><span className="xml-indent">&nbsp;</span><span className="xml-punc">&lt;/</span><b>cac:AccountingSupplierParty</b><span className="xml-punc">&gt;</span></div>
                  <div><em>08</em><span className="xml-indent">&nbsp;</span><span className="xml-punc">&lt;</span><b>cac:LegalMonetaryTotal</b><span className="xml-punc">&gt;</span></div>
                  <div><em>09</em><span className="xml-indent">&nbsp;&nbsp;</span><span className="xml-punc">&lt;</span><b>cbc:PayableAmount</b><span className="xml-punc">&gt;</span>774.40</div>
                  <div className="xml-code-muted"><em>10</em>&nbsp;…</div>
                  <div><em>11</em><span className="xml-punc">&lt;/</span><b>Invoice</b><span className="xml-punc">&gt;</span></div>
                </div>
                <div className="home-xml-footer"><CheckCircle2 className="size-4" /><span>{visual.valid}</span><span className="home-xml-footer-badge">XML</span></div>
              </div>
            </div>
            <div className="home-workspace-footer">
              <span><Lock className="size-3.5" /> {visual.assurance}</span>
              <span>{visual.pdfLabel} <ArrowRight className="size-3" /> UBL XML</span>
            </div>
          </div>
        </div>
      </section>
      <section className="home-trust-section border-y border-border bg-surface"><div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 xl:grid-cols-2"><div><h2 className="font-display text-3xl tracking-tight">{t(lang, "honest_title")}</h2><p className="mt-4 text-muted">{t(lang, "honest_is")}</p><p className="mt-4 flex items-start gap-2 text-muted"><ShieldOff className="mt-1 size-4 shrink-0 text-accent" />{t(lang, "honest_isnot")}</p></div><div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">{[{ t: "how_1_t", d: "how_1" },{ t: "how_2_t", d: "how_2" },{ t: "how_3_t", d: "how_3" }].map((item, i) => <div key={item.t} className="home-how-step rounded-xl border border-border bg-elevated p-4"><p className="home-how-step-number">{String(i + 1).padStart(2, "0")}</p><h3 className="mt-1 font-medium">{t(lang, item.t as "how_1_t")}</h3><p className="mt-1 text-sm text-muted">{t(lang, item.d as "how_1")}</p></div>)}</div></div></section>
      <section className="home-mandate-section mx-auto max-w-6xl px-4 py-16"><h2 className="font-display text-3xl tracking-tight">{t(lang, "mandate_title")}</h2><p className="mt-4 max-w-3xl text-muted">{t(lang, "mandate_body")}</p></section>
      <section className="home-pricing-section border-t border-border bg-surface"><div className="mx-auto max-w-6xl px-4 py-16"><h2 className="font-display text-3xl tracking-tight">{t(lang, "pricing_title")}</h2><p className="mt-2 text-muted">{t(lang, "pricing_sub")}</p>
        <div className="mx-auto mt-6 flex w-fit rounded-full border border-border bg-elevated p-1" aria-label={copy[lang].billingPeriod}>{(["month", "year"] as const).map((value) => <button key={value} type="button" aria-pressed={interval === value} onClick={() => setInterval(value)} className={cn("rounded-full px-5 py-2 text-sm font-medium transition", interval === value ? "bg-accent text-accent-foreground" : "text-muted hover:text-foreground")}>{value === "month" ? copy[lang].monthly : copy[lang].annual}{value === "year" && <span className="ml-2 text-xs">{copy[lang].save}</span>}</button>)}</div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">{PRICING.tiers.map((tier) => { const localized = tier.localized[lang]; const annualSaving = (tier.price * 12 - tier.annualPrice).toFixed(2); const annualEffective = (tier.annualPrice / 12).toFixed(2); const displayPrice = tier.price === 0 ? null : interval === "year" ? tier.annualPrice : tier.price; const loginPath = tier.id === "free" ? "/converter" : `/login?plan=${tier.id}&interval=${interval}`; return <div key={tier.id} className={cn("flex flex-col rounded-2xl border bg-elevated p-5", tier.popular ? "border-accent" : "border-border")}><div className="flex items-baseline justify-between"><h3 className="font-medium">{localized.name}</h3>{tier.popular ? <span className="text-xs text-accent">{copy[lang].popular}</span> : null}</div><p className="mt-3 font-display text-3xl">{tier.price === 0 ? "€0" : <>€{displayPrice}<span className="text-base font-normal"> / {interval === "year" ? copy[lang].year : copy[lang].month}</span></>}</p><p className="mt-1 text-sm text-muted">{tier.invoices} {t(lang, "pricing_invoices")}</p>{tier.price > 0 && interval === "year" && <div className="mt-2 rounded-lg border border-accent/40 bg-accent/5 px-3 py-2"><p className="font-medium">{copy[lang].save} · {copy[lang].saveYear} €{annualSaving}/{copy[lang].year}</p><p className="text-sm text-muted">€{annualEffective} {copy[lang].effective}</p></div>}{tier.price > 0 && interval === "month" && <p className="mt-2 text-sm text-muted">€{tier.annualPrice} / {copy[lang].year} — {copy[lang].save}</p>}<ul className="mt-4 flex-1 space-y-2 text-sm text-muted">{localized.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><Button asChild className="mt-5" variant={tier.id === "free" ? "default" : "outline"}><a href={loginPath}>{localized.cta}</a></Button></div>; })}</div>
      </div></section>
      <section className="mx-auto max-w-6xl px-4 py-16"><h2 className="font-display text-3xl tracking-tight">{t(lang, "faq_title")}</h2><div className="mt-8 grid gap-4 md:grid-cols-2">{([["faq_1_q", "faq_1_a"],["faq_2_q", "faq_2_a"],["faq_3_q", "faq_3_a"],["faq_4_q", "faq_4_a"]] as const).map(([q, a]) => <div key={q} className="rounded-xl border border-border bg-elevated p-5"><h3 className="flex items-start gap-2 font-medium"><FileCheck2 className="mt-0.5 size-4 text-accent" />{t(lang, q)}</h3><p className="mt-2 text-sm text-muted">{t(lang, a)}</p></div>)}</div></section>
    </main>
  );
}
