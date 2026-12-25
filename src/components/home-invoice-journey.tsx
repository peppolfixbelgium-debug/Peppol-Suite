import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, Check, Lock } from "lucide-react";

export type HomeVisualCopy = {
  invoice: string;
  standard: string;
  valid: string;
  builtFor: string;
  assurance: string;
  pdfLabel: string;
  ready: string;
  extract: string;
  validate: string;
  due: string;
  consulting: string;
  support: string;
  vat: string;
  demo: string;
  amountConsulting: string;
  amountSupport: string;
  amountVat: string;
  amountDue: string;
  chipVat: string;
};

type HomeInvoiceJourneyProps = {
  visual: HomeVisualCopy;
  /** Legacy view hooks kept so the composed split-view styling/tests stay wired. */
  documentClassName: string;
  xmlClassName: string;
  stamp: ReactNode;
};

const XML_TAGS = ["cbc:ID", "cbc:EndpointID", "cac:TaxTotal", "cbc:PayableAmount"] as const;

const PARTICLES = [0, 1, 2, 3, 4, 5] as const;

const delay = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

/**
 * Decorative, CSS-only animation of an invoice's journey: a PDF document is
 * scanned, its fields stream as particles through a transform core, and land
 * as validated UBL XML nodes. Purely illustrative — hidden from assistive
 * tech, no interactive elements, and stilled by prefers-reduced-motion.
 */
export function HomeInvoiceJourney({ visual, documentClassName, xmlClassName, stamp }: HomeInvoiceJourneyProps) {
  const steps = ["PDF", visual.extract, visual.validate, "UBL XML"];
  const xmlValues = ["BE-2026-0148", "0208:0734…", visual.amountVat, visual.amountDue];
  return (
    <div className="hv-stage" aria-hidden="true">
      <div className="hv-aurora" />
      <div className="hv-dotgrid" />

      <div className="hv-topbar">
        <div className="hv-window-dots"><i /><i /><i /></div>
        <div className="hv-topbar-title"><img src="/logo.svg?v=3" alt="" className="hv-brand-logo brand-logo-light" /><img src="/logo-dark.svg?v=3" alt="" className="hv-brand-logo brand-logo-dark" /><span>{visual.builtFor}</span></div>
        <span className="hv-live"><i />{visual.ready}</span>
      </div>

      <div className="hv-scene">
        <div className="hv-ring hv-ring-outer" />
        <div className="hv-ring hv-ring-inner" />

        <svg className="hv-path" viewBox="0 0 100 62" preserveAspectRatio="none" focusable="false">
          <path className="hv-path-base" d="M10 38 C 30 12, 42 52, 50 31 S 72 12, 90 31" />
          <path className="hv-path-flow" d="M10 38 C 30 12, 42 52, 50 31 S 72 12, 90 31" />
        </svg>

        {/* Source document */}
        <div className={`hv-pdf ${documentClassName}`}>
          <span className="hv-scan" />
          <div className="hv-doc-head">
            <span className="hv-doc-mark">N</span>
            <span className="hv-doc-id">
              <b>NORTHLINE</b>
              <small>{visual.invoice}</small>
            </span>
            {stamp}
          </div>
          <div className="hv-doc-row"><span>{visual.consulting}</span><span>{visual.amountConsulting}</span></div>
          <div className="hv-doc-row"><span>{visual.support}</span><span>{visual.amountSupport}</span></div>
          <div className="hv-doc-row hv-doc-field" style={delay(0)}><span>{visual.vat}</span><span>{visual.amountVat}</span></div>
          <div className="hv-doc-row hv-doc-field hv-doc-total" style={delay(2)}>
            <span>{visual.due}</span><strong>{visual.amountDue}</strong>
          </div>
          <div className="hv-doc-iban">IBAN BE68 •••• •••• 9012</div>
        </div>

        {/* Transform core */}
        <div className="hv-core">
          <span className="hv-core-ring" />
          <span className="hv-core-glyph">{"</>"}</span>
        </div>

        {/* Structured output */}
        <div className={`hv-xml ${xmlClassName}`}>
          <div className="hv-xml-head">
            <span className="hv-xml-title"><span className="hv-xml-brackets">{"<>"}</span>{visual.standard}</span>
            <span className="hv-xml-version">2.1</span>
          </div>
          <div className="hv-nodes">
            {XML_TAGS.map((tag, i) => (
              <div key={tag} className="hv-node" style={delay(i * 2)}>
                <span className="hv-node-check" style={delay(i * 2)}><Check className="size-3" strokeWidth={3.5} /></span>
                <span className="hv-node-tag">{tag}</span>
                <span className="hv-node-value">{xmlValues[i]}</span>
              </div>
            ))}
          </div>
          <div className="hv-xml-foot"><Check className="size-3.5" strokeWidth={3} /><span>{visual.valid}</span></div>
        </div>

        <span className="hv-valid-badge"><Check className="size-5" strokeWidth={3.5} /></span>

        {PARTICLES.map((i) => (
          <span key={i} className={`hv-particle hv-particle-${i % 3}`} style={delay(-i * 0.7)} />
        ))}

        <span className="hv-chip hv-chip-iban" style={delay(-1.2)}>IBAN · BE68</span>
        <span className="hv-chip hv-chip-vat" style={delay(-3.4)}>{visual.chipVat}</span>
        <span className="hv-chip hv-chip-total" style={delay(-2.1)}>{visual.amountDue}</span>
      </div>

      <div className="hv-steps">
        {steps.map((step, i) => (
          <div key={step} className="hv-step">
            <span className="hv-step-dot" style={delay(i * 2)} />
            <span className="hv-step-label">{step}</span>
          </div>
        ))}
      </div>

      <div className="hv-footer">
        <span><Lock className="size-3.5" />{visual.assurance}</span>
        <span>{visual.pdfLabel}<ArrowRight className="size-3" />UBL XML</span>
      </div>
    </div>
  );
}
