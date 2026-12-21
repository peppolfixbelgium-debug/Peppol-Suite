import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/peppol/i18n";
import { cn } from "@/lib/utils";

/**
 * Q — Invoice Fingerprint (preview direction, 2026-12-21).
 * The forever invoice card, transformed: drag the </> orb seam across it and
 * the PDF literally becomes valid UBL under your finger, inside a living
 * constellation fingerprint. Prove = scan beam + seam sweep + PROVEN stamp.
 * Demo data only (NORTHLINE sample); real conversion lives in /converter.
 */

export type FingerprintVisual = {
  invoice: string;
  standard: string;
  valid: string;
  due: string;
  consulting: string;
  support: string;
  vat: string;
  amountConsulting: string;
  amountSupport: string;
  amountVat: string;
  amountDue: string;
  chipVat: string;
  demo: string;
};

const copy = {
  en: {
    prove: "Prove this invoice",
    drop: "Drop your PDF",
    sample: "Try a sample invoice",
    honest:
      "We prepare and prove. Your Access Point delivers — Peppol Suite is not a certified Access Point, and payments are not open yet.",
    drag: "DRAG THE ORB ⟷ PDF BECOMES UBL",
    sliderLabel: "Drag to reveal the UBL XML side of the invoice",
    invoiceMeta: "Invoice · BE-2026-0148",
    xmlMeta: "Same invoice. Machine-proven.",
    payable: "PAYABLE",
    ready: "Ready for your Access Point",
    proven: "PROVEN ✓",
    endpointChip: "Endpoint 0208",
    ibanChip: "IBAN BE68 ···· 9012",
    deck: [
      ["01 · DROP", "PDF in", "Any invoice PDF. No template, no retyping."],
      ["02 · DRAG", "See the truth", "Slide the seam — human invoice, machine UBL, side by side."],
      ["03 · PROVE", "Fingerprint checked", "VAT, endpoint, IBAN, totals — lit up or flagged."],
      ["04 · SEND", "Your AP delivers", "Hand proven UBL to your Access Point with confidence."],
    ],
    marquee: "PDF → UBL ✦ BIS BILLING 3.0 ✦ VAT ✓ ✦ ENDPOINT 0208 ✓ ✦ IBAN ✓ ✦ €774.40 ✓ ✦ PROVEN BEFORE IT TRAVELS ✦ ",
  },
  fr: {
    prove: "Prouver cette facture",
    drop: "Déposez votre PDF",
    sample: "Essayer un exemple",
    honest:
      "Nous préparons et prouvons. Votre point d’accès livre — Peppol Suite n’est pas un point d’accès certifié, et les paiements ne sont pas encore ouverts.",
    drag: "GLISSEZ L’ORBE ⟷ LE PDF DEVIENT UBL",
    sliderLabel: "Glissez pour révéler le côté XML UBL de la facture",
    invoiceMeta: "Facture · BE-2026-0148",
    xmlMeta: "Même facture. Prouvée par la machine.",
    payable: "À PAYER",
    ready: "Prêt pour votre point d’accès",
    proven: "PROUVÉ ✓",
    endpointChip: "Point de terminaison 0208",
    ibanChip: "IBAN BE68 ···· 9012",
    deck: [
      ["01 · DÉPOSER", "PDF entrant", "Tout PDF de facture. Aucun modèle, aucune ressaisie."],
      ["02 · GLISSER", "Voir la vérité", "Glissez la couture — facture humaine, UBL machine, côte à côte."],
      ["03 · PROUVER", "Empreinte vérifiée", "TVA, point de terminaison, IBAN, totaux — allumés ou signalés."],
      ["04 · ENVOYER", "Votre AP livre", "Remettez l’UBL prouvé à votre point d’accès en confiance."],
    ],
    marquee: "PDF → UBL ✦ BIS BILLING 3.0 ✦ TVA ✓ ✦ POINT 0208 ✓ ✦ IBAN ✓ ✦ 774,40 € ✓ ✦ PROUVÉ AVANT DE VOYAGER ✦ ",
  },
  nl: {
    prove: "Bewijs deze factuur",
    drop: "Sleep uw pdf hierheen",
    sample: "Probeer een voorbeeld",
    honest:
      "Wij bereiden voor en bewijzen. Uw toegangspunt levert — Peppol Suite is geen gecertificeerd toegangspunt, en betalingen zijn nog niet geopend.",
    drag: "SLEEP DE BOL ⟷ PDF WORDT UBL",
    sliderLabel: "Sleep om de UBL-XML-kant van de factuur te onthullen",
    invoiceMeta: "Factuur · BE-2026-0148",
    xmlMeta: "Dezelfde factuur. Machine-bewezen.",
    payable: "TE BETALEN",
    ready: "Klaar voor uw toegangspunt",
    proven: "BEWEZEN ✓",
    endpointChip: "Eindpunt 0208",
    ibanChip: "IBAN BE68 ···· 9012",
    deck: [
      ["01 · SLEPEN", "Pdf erin", "Elke factuur-pdf. Geen sjabloon, niet overtypen."],
      ["02 · SCHUIVEN", "Zie de waarheid", "Schuif de naad — menselijke factuur, machine-UBL, zij aan zij."],
      ["03 · BEWIJZEN", "Vingerafdruk gecontroleerd", "Btw, eindpunt, IBAN, totalen — opgelicht of gemarkeerd."],
      ["04 · VERZENDEN", "Uw AP levert", "Geef bewezen UBL met vertrouwen aan uw toegangspunt."],
    ],
    marquee: "PDF → UBL ✦ BIS BILLING 3.0 ✦ BTW ✓ ✦ EINDPUNT 0208 ✓ ✦ IBAN ✓ ✦ € 774,40 ✓ ✦ BEWEZEN VOOR HET REIST ✦ ",
  },
} as const;

const clampSplit = (v: number) => Math.max(8, Math.min(92, v));

export function InvoiceFingerprint({ lang, visual }: { lang: Lang; visual: FingerprintVisual }) {
  const c = copy[lang];
  const [split, setSplit] = useState(52);
  const [phase, setPhase] = useState<"idle" | "proving" | "proved">("idle");
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const dragging = useRef(false);
  const timers = useRef<number[]>([]);
  const burstRef = useRef<(() => void) | null>(null);
  const splitRef = useRef(split);
  splitRef.current = split;

  const reducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Intro sweep: seam glides across once so the hook explains itself.
  useEffect(() => {
    if (reducedMotion()) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (t > 2.4 || dragging.current) {
        if (!dragging.current) setSplit(52);
        return;
      }
      setSplit(52 + Math.sin(t * 2.6) * 30 * Math.max(0, 1 - t / 2.4));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Constellation fingerprint canvas: mouse-reactive, pauses offscreen/hidden.
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section || reducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;
    let mx = -9999;
    let my = -9999;
    type Pt = { x: number; y: number; vx: number; vy: number; r: number; hue: number };
    let pts: Pt[] = [];
    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(100, Math.max(36, Math.floor(w / 13)));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.6,
        hue: [199, 262, 160][Math.floor(Math.random() * 3)],
      }));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);
    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    section.addEventListener("pointermove", onMove);
    burstRef.current = () => {
      for (const p of pts) {
        p.vx += (Math.random() - 0.5) * 3;
        p.vy += (Math.random() - 0.5) * 3;
      }
    };
    const loop = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d > 0 && d < 150) {
          p.x += ((p.x - mx) / d) * 0.7;
          p.y += ((p.y - my) / d) * 0.7;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue},95%,72%,.9)`;
        ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i];
          const b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 125) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(96,165,250,${(1 - d / 125) * 0.3})`;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(
      ([entry]) => {
        const shouldRun = entry.isIntersecting && !document.hidden;
        if (shouldRun && !running) {
          running = true;
          raf = requestAnimationFrame(loop);
        } else if (!shouldRun) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.02 },
    );
    io.observe(section);
    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      burstRef.current = null;
    };
  }, []);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const fromPointer = useCallback((clientX: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSplit(clampSplit(((clientX - rect.left) / rect.width) * 100));
  }, []);

  const prove = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    if (reducedMotion()) {
      setSplit(12);
      setPhase("proved");
      return;
    }
    setPhase("proving");
    const target = 12;
    const step = () => {
      const cur = splitRef.current;
      const next = cur + (target - cur) * 0.12;
      setSplit(next);
      if (Math.abs(next - target) > 1) {
        timers.current.push(window.setTimeout(step, 30));
      }
    };
    step();
    timers.current.push(
      window.setTimeout(() => {
        setPhase("proved");
        burstRef.current?.();
      }, 1450),
    );
  }, []);

  return (
    <>
    <section ref={sectionRef} className="qf-hero">
      <canvas ref={canvasRef} className="qf-sky" aria-hidden="true" />
      <div className="qf-glow qf-g1" aria-hidden="true" />
      <div className="qf-glow qf-g2" aria-hidden="true" />
      <div className="qf-glow qf-g3" aria-hidden="true" />
      <div className="qf-wrap">
        <div className="qf-grid">
          <div className="qf-copy">
            <p className="qf-kicker">
              <i aria-hidden="true" />
              {t(lang, "hero_kicker")}
            </p>
            <h1 className="qf-title">{t(lang, "hero_title")}</h1>
            <p className="qf-sub">{t(lang, "hero_sub")}</p>
            <div className="qf-cta">
              <button type="button" className="qf-btn" onClick={prove}>
                <Sparkles className="size-4" aria-hidden="true" />
                {c.prove}
              </button>
              <Link to="/converter" className="qf-btn2">
                {c.drop}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="qf-honest">{c.honest}</p>
            <p className="qf-privacy">
              <Lock className="size-3.5" aria-hidden="true" />
              {t(lang, "privacy_chip")} ·{" "}
              <Link to="/converter" search={{ sample: true }}>
                {c.sample}
              </Link>
            </p>
            <p className="qf-draghint" aria-hidden="true">
              {c.drag}
            </p>
          </div>

          <div className="qf-stage">
            <div className="qf-ring" aria-hidden="true" />
            <div className="qf-ring qf-ring2" aria-hidden="true" />
            <div className="qf-chip qf-c1">
              {visual.chipVat} <b>✓</b>
            </div>
            <div className="qf-chip qf-c2">
              {c.endpointChip} <b>✓</b>
            </div>
            <div className="qf-chip qf-c3">
              {c.ibanChip} <b>✓</b>
            </div>
            <div className="qf-chip qf-c4">
              {visual.standard} <b>✓</b>
            </div>
            <div
              ref={cardRef}
              className={cn("qf-card", phase === "proving" && "qf-proving", phase === "proved" && "qf-proved")}
              style={{ "--qf-split": `${split}%` } as React.CSSProperties}
              role="slider"
              aria-label={c.sliderLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(split)}
              aria-orientation="horizontal"
              tabIndex={0}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                fromPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (dragging.current) fromPointer(e.clientX);
              }}
              onPointerUp={() => {
                dragging.current = false;
              }}
              onPointerCancel={() => {
                dragging.current = false;
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setSplit((s) => clampSplit(s - 4));
                }
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setSplit((s) => clampSplit(s + 4));
                }
                if (e.key === "Home") setSplit(8);
                if (e.key === "End") setSplit(92);
              }}
            >
              <div className="qf-layer qf-pdf">
                <span className="qf-tagrow">
                  <span className="qf-tag">{visual.invoice.toUpperCase()}</span>
                  <span className="qf-demo">{visual.demo}</span>
                </span>
                <h2>NORTHLINE</h2>
                <p>{c.invoiceMeta}</p>
                <div className="qf-rows">
                  <div className="qf-row">
                    <span>{visual.consulting}</span>
                    <b>{visual.amountConsulting}</b>
                  </div>
                  <div className="qf-row">
                    <span>{visual.support}</span>
                    <b>{visual.amountSupport}</b>
                  </div>
                  <div className="qf-row">
                    <span>{visual.vat}</span>
                    <b>{visual.amountVat}</b>
                  </div>
                </div>
                <div className="qf-total">
                  <small>{visual.due.toUpperCase()}</small>
                  <strong>{visual.amountDue}</strong>
                </div>
              </div>
              <div className="qf-layer qf-xml" aria-hidden="true">
                <span className="qf-tag">&lt;/&gt; {visual.standard.toUpperCase()}</span>
                <h2>{visual.valid}</h2>
                <p>{c.xmlMeta}</p>
                <div className="qf-rows">
                  <div className="qf-row">
                    <span>cbc:ID</span>
                    <b>BE-2026-0148 ✓</b>
                  </div>
                  <div className="qf-row">
                    <span>cbc:EndpointID</span>
                    <b>0208:0734… ✓</b>
                  </div>
                  <div className="qf-row">
                    <span>cac:TaxTotal</span>
                    <b>{visual.amountVat} ✓</b>
                  </div>
                </div>
                <div className="qf-total">
                  <small>{c.payable}</small>
                  <strong>{visual.amountDue}</strong>
                </div>
                <span className="qf-valid">✓ {c.ready}</span>
              </div>
              <div className="qf-scan" aria-hidden="true" />
              <div className="qf-seam" aria-hidden="true" />
              <div className="qf-orb" aria-hidden="true">
                &lt;/&gt;
              </div>
              <div className="qf-stamp" aria-hidden="true">
                {c.proven}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    {/* Deck sits on the normal page background, same as every section
        below it (Veeresh: why is the second section dark?). Only the
        hero keeps the dark fingerprint stage. */}
    <section className="qf-deck-section">
      <div className="qf-deck-wrap">
        <div className="qf-deck">
          {c.deck.map(([k, title, body]) => (
            <div className="qf-step" key={k}>
              <small>{k}</small>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
        <div className="qf-marquee" aria-hidden="true">
          <div>{c.marquee.repeat(2)}</div>
        </div>
      </div>
    </section>
    </>
  );
}
