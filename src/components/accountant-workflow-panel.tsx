import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth/local";
import { usePrefs } from "@/lib/peppol/prefs";

type WorkflowRow = { name: string; status: string };

const CLIENT_KEY = "peppol-suite-phase2-client-context";

const COPY = {
  en: { aria: "Accountant workflow", kicker: "P0 · ACCOUNTANT WORKFLOW", title: "Client context & review queue", sub: "Keep the active client visible while processing a batch. This Phase 2 foundation is local-only and does not change production data, quotas, or entitlements.", none: "No client selected", label: "Active client / company", placeholder: "e.g. Client Horizon BV", set: "Set client", clear: "Clear", stored: "Stored only in this browser for the signed-in account; no client record is created.", batch: "Batch", ready: "Ready", review: "Review", queue: "Review queue", current: "Current batch", doc: "document", docs: "documents", empty: "No documents need review." },
  fr: { aria: "Workflow comptable", kicker: "P0 · WORKFLOW COMPTABLE", title: "Contexte client et file de contrôle", sub: "Gardez le client actif visible pendant le traitement d’un lot. Cette base Phase 2 reste locale et ne modifie pas les données, quotas ou droits de production.", none: "Aucun client sélectionné", label: "Client / société actif", placeholder: "ex. Client Horizon BV", set: "Définir", clear: "Effacer", stored: "Stocké uniquement dans ce navigateur pour le compte connecté ; aucun client n’est créé.", batch: "Lot", ready: "Prêts", review: "À contrôler", queue: "File de contrôle", current: "Lot actuel", doc: "document", docs: "documents", empty: "Aucun document à contrôler." },
  nl: { aria: "Accountantsworkflow", kicker: "P0 · ACCOUNTANTSWORKFLOW", title: "Klantcontext en controlelijst", sub: "Houd de actieve klant zichtbaar tijdens batchverwerking. Deze Phase 2-basis blijft lokaal en wijzigt geen productiegegevens, quota of rechten.", none: "Geen klant geselecteerd", label: "Actieve klant / bedrijf", placeholder: "bv. Client Horizon BV", set: "Klant instellen", clear: "Wissen", stored: "Alleen lokaal in deze browser voor het ingelogde account; er wordt geen klantrecord aangemaakt.", batch: "Batch", ready: "Klaar", review: "Controle", queue: "Controlevel", current: "Huidige batch", doc: "document", docs: "documenten", empty: "Geen documenten ter controle." },
} as const;

export function AccountantWorkflowPanel({ rows }: { rows: WorkflowRow[] }) {
  const lang = usePrefs((s) => s.lang);
  const { user } = useAuth();
  const tx = COPY[lang];
  const storageKey = user ? `${CLIENT_KEY}:${user.id}` : CLIENT_KEY;
  const [client, setClient] = useState("");
  const [draft, setDraft] = useState("");
  const [showReviewOnly, setShowReviewOnly] = useState(false);

  useEffect(() => {
    try {
      const saved = storageKey ? window.localStorage.getItem(storageKey) ?? "" : "";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClient(saved);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(saved);
    } catch {
      /* local-only enhancement */
    }
  }, [storageKey]);

  function saveClient() {
    const next = draft.trim();
    setClient(next);
    setShowReviewOnly(false);
    try {
      if (next) window.localStorage.setItem(storageKey, next);
      else window.localStorage.removeItem(storageKey);
    } catch {
      /* local-only enhancement */
    }
  }

  function clearClient() {
    setDraft("");
    setClient("");
    setShowReviewOnly(false);
    try { if (storageKey) window.localStorage.removeItem(storageKey); } catch { /* local-only enhancement */ }
  }

  const queue = useMemo(() => ({
    total: rows.length,
    ready: rows.filter((row) => /ready|pass|success|ok/i.test(row.status)).length,
    review: rows.filter((row) => !/ready|pass|success|ok/i.test(row.status)).length,
  }), [rows]);

  const reviewRows = useMemo(
    () => rows.filter((row) => !/ready|pass|success|ok/i.test(row.status)),
    [rows],
  );

  const visibleRows = showReviewOnly ? reviewRows : rows;

  return (
    <section className="mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-5" aria-label={tx.aria}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{tx.kicker}</p>
          <h2 className="mt-1 font-display text-2xl">{tx.title}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">{tx.sub}</p>
        </div>
        <span className="rounded-full border border-border bg-elevated px-3 py-1 text-xs font-semibold">{client || tx.none}</span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl border border-border bg-elevated p-4">
          <label htmlFor="phase2-client-context" className="text-sm font-medium">{tx.label}</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input id="phase2-client-context" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={tx.placeholder} className="min-w-0 flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
            <button type="button" onClick={saveClient} className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white">{tx.set}</button>
            {client ? <button type="button" onClick={clearClient} className="rounded-md border border-border px-4 py-2 text-sm font-semibold">{tx.clear}</button> : null}
          </div>
          <p className="mt-2 text-xs text-muted">{tx.stored}</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => setShowReviewOnly(false)} className={`rounded-xl border border-border bg-elevated p-3 text-left ${!showReviewOnly ? "ring-2 ring-accent" : ""}`} aria-pressed={!showReviewOnly}>
            <p className="text-xs text-muted">{tx.batch}</p><p className="mt-1 font-display text-2xl">{queue.total}</p>
          </button>
          <div className="rounded-xl border border-border bg-elevated p-3"><p className="text-xs text-muted">{tx.ready}</p><p className="mt-1 font-display text-2xl">{queue.ready}</p></div>
          <button type="button" onClick={() => setShowReviewOnly(true)} className={`rounded-xl border border-border bg-elevated p-3 text-left ${showReviewOnly ? "ring-2 ring-accent" : ""}`} aria-pressed={showReviewOnly}>
            <p className="text-xs text-muted">{tx.review}</p><p className="mt-1 font-display text-2xl">{queue.review}</p>
          </button>
        </div>
      </div>

      {rows.length ? (
        <div className="mt-4 rounded-xl border border-border bg-elevated p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">{showReviewOnly ? tx.queue : tx.current}</p>
            <span className="text-xs text-muted">{visibleRows.length} {visibleRows.length === 1 ? tx.doc : tx.docs}</span>
          </div>
          {visibleRows.length ? (
            <div className="mt-3 space-y-2">
              {visibleRows.map((row) => (
                <div key={row.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                  <span className="min-w-0 truncate">{row.name}</span>
                  <span className="text-xs text-muted">{row.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">{tx.empty}</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
