import { ArrowRight, FileCode2, FileText, ShieldCheck, Workflow } from "lucide-react";
import type { Lang } from "@/lib/peppol/i18n";

const copy: Record<Lang, {
  aria: string; eyebrow: string; title: string; description: string; workspace: string; ready: string;
  source: string; invoice: string; pdf: string; output: string; xml: string; format: string;
  steps: string; privateTitle: string; privateBody: string; peppolTitle: string; peppolBody: string;
}> = {
  en: {
    aria: "Peppol Suite product overview",
    eyebrow: "BELGIAN E-INVOICING WORKSPACE",
    title: "Move from invoice files to a clearer Peppol workflow.",
    description: "Turn supplier PDFs into structured invoice data and Peppol BIS 3.0 UBL XML, with a workspace built around review and day-to-day accounting.",
    workspace: "WORKSPACE", ready: "READY TO REVIEW",
    source: "SOURCE DOCUMENT", invoice: "Supplier invoice", pdf: "PDF · stays in browser",
    output: "STRUCTURED OUTPUT", xml: "Peppol UBL XML", format: "BIS 3.0 · downloadable",
    steps: "Extract → check → export",
    privateTitle: "Single-file privacy", privateBody: "PDF parsing for a single conversion stays in your browser.",
    peppolTitle: "Built for Peppol", peppolBody: "Generate structured XML for your own review and delivery workflow."
  },
  fr: {
    aria: "Présentation du produit Peppol Suite",
    eyebrow: "ESPACE DE FACTURATION ÉLECTRONIQUE BELGE",
    title: "Des factures à un flux Peppol plus clair.",
    description: "Transformez les PDF fournisseurs en données structurées et en XML UBL Peppol BIS 3.0, avec un espace conçu pour la vérification et la comptabilité au quotidien.",
    workspace: "ESPACE DE TRAVAIL", ready: "PRÊT À VÉRIFIER",
    source: "DOCUMENT SOURCE", invoice: "Facture fournisseur", pdf: "PDF · reste dans le navigateur",
    output: "RÉSULTAT STRUCTURÉ", xml: "XML UBL Peppol", format: "BIS 3.0 · téléchargeable",
    steps: "Extraire → vérifier → exporter",
    privateTitle: "Confidentialité des fichiers", privateBody: "L’analyse d’un PDF unique reste dans votre navigateur.",
    peppolTitle: "Conçu pour Peppol", peppolBody: "Générez un XML structuré pour votre processus de vérification et d’envoi."
  },
  nl: {
    aria: "Productoverzicht van Peppol Suite",
    eyebrow: "BELGISCHE E-FACTUURWERKPLEK",
    title: "Van factuurbestand naar een heldere Peppol-workflow.",
    description: "Zet leveranciers-pdf’s om in gestructureerde factuurgegevens en Peppol BIS 3.0 UBL-XML, in een werkplek voor controle en dagelijkse boekhouding.",
    workspace: "WERKPLEK", ready: "KLAAR VOOR CONTROLE",
    source: "BRONDOCUMENT", invoice: "Leveranciersfactuur", pdf: "PDF · blijft in de browser",
    output: "GESTRUCTUREERDE UITVOER", xml: "Peppol UBL-XML", format: "BIS 3.0 · downloadbaar",
    steps: "Uitlezen → controleren → exporteren",
    privateTitle: "Privacy per bestand", privateBody: "Een losse pdf wordt in uw browser verwerkt.",
    peppolTitle: "Gebouwd voor Peppol", peppolBody: "Genereer gestructureerde XML voor uw eigen controle- en verzendproces."
  }
};

export function AuthStory({ lang }: { lang: Lang }) {
  const text = copy[lang];
  return (
    <aside className="auth-story" aria-label={text.aria}>
      <img src="/logo-dark.svg?v=3" alt="Peppol Suite" className="liquid-auth-logo" /><div className="auth-story-heading">
        <span className="auth-story-eyebrow"><span className="auth-story-eyebrow-mark" />{text.eyebrow}</span>
        <h2>{text.title}</h2>
        <p>{text.description}</p>
      </div>

      <div className="auth-product-preview" aria-hidden="true">
        <div className="auth-preview-chrome">
          <div className="auth-window-dots"><span /><span /><span /></div>
          <span className="auth-preview-name"><Workflow size={13} strokeWidth={1.8} /> {text.workspace}</span>
          <span className="auth-preview-state"><i />{text.ready}</span>
        </div>
        <div className="auth-flow-grid">
          <div className="auth-flow-card auth-flow-source">
            <span className="auth-flow-file-icon"><FileText size={21} strokeWidth={1.7} /></span>
            <span className="auth-flow-label">{text.source}</span>
            <strong>{text.invoice}</strong>
            <small>{text.pdf}</small>
          </div>
          <span className="auth-flow-arrow"><ArrowRight size={17} strokeWidth={1.8} /></span>
          <div className="auth-flow-card auth-flow-output">
            <span className="auth-flow-file-icon"><FileCode2 size={21} strokeWidth={1.7} /></span>
            <span className="auth-flow-label">{text.output}</span>
            <strong>{text.xml}</strong>
            <small>{text.format}</small>
          </div>
        </div>
        <div className="auth-preview-foot">
          <span><i />{text.steps}</span>
          <span className="auth-preview-foot-icon"><ShieldCheck size={15} /> HTTPS</span>
        </div>
      </div>

      <div className="liquid-auth-proof" aria-hidden="true"><span className="liquid-auth-stamp">PROVEN ✓</span><span>VAT checked</span><span>Endpoint 0208</span><span>BIS Billing 3.0</span></div><div className="auth-story-points">
        <div className="auth-story-point">
          <span className="auth-story-point-icon"><ShieldCheck size={17} strokeWidth={1.8} /></span>
          <div><strong>{text.privateTitle}</strong><p>{text.privateBody}</p></div>
        </div>
        <div className="auth-story-point">
          <span className="auth-story-point-icon auth-story-point-icon-alt"><FileCode2 size={17} strokeWidth={1.8} /></span>
          <div><strong>{text.peppolTitle}</strong><p>{text.peppolBody}</p></div>
        </div>
      </div>
    </aside>
  );
}
