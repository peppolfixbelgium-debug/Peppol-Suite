import { Link } from "@tanstack/react-router";
import { Check, Copy, Eye, EyeOff, KeyRound, Lock, Plus, RotateCcw, ShieldCheck, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Lang } from "@/lib/peppol/i18n";

/**
 * API keys UI for the existing plan-gated endpoints in api/api-keys.ts:
 *   GET    /api/api-keys          -> { keys: ApiKeyRow[] }            (session required)
 *   POST   /api/api-keys          -> 201 { key, secret }              (Business plan or admin; 403 otherwise)
 *   DELETE /api/api-keys { id }   -> { ok: true }                     (revokes own key)
 * The secret is returned exactly once by POST. It is held only in component
 * state, never logged, never persisted, and cleared when dismissed.
 */
export type ApiKeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  expires_at: string | null;
  revoked_at: string | null;
};

const LOCALES: Record<Lang, string> = { en: "en-GB", fr: "fr-BE", nl: "nl-BE" };

function formatDate(lang: Lang, value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium" }).format(date);
}

function keyState(row: ApiKeyRow): "active" | "revoked" | "expired" {
  if (row.revoked_at) return "revoked";
  if (row.expires_at && new Date(row.expires_at).getTime() <= Date.now()) return "expired";
  return "active";
}

export function ApiKeysPanel({
  lang,
  tx,
  eligible,
}: {
  lang: Lang;
  tx: (key: string) => string;
  /** Mirrors the server gate: Business plan (api_access) or admin. Server still enforces with 403. */
  eligible: boolean;
}) {
  const [keys, setKeys] = useState<ApiKeyRow[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [planGated, setPlanGated] = useState(!eligible);
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [secretVisible, setSecretVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const secretInputRef = useRef<HTMLInputElement>(null);

  const fetchKeys = useCallback(async (): Promise<ApiKeyRow[]> => {
    const response = await fetch("/api/api-keys", { credentials: "include" });
    if (!response.ok) throw new Error(`api-keys ${response.status}`);
    const body = (await response.json()) as { keys?: ApiKeyRow[] };
    return Array.isArray(body.keys) ? body.keys : [];
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchKeys()
      .then((rows) => { if (!cancelled) setKeys(rows); })
      .catch(() => { if (!cancelled) { setKeys(null); setLoadError(true); } });
    return () => { cancelled = true; };
  }, [fetchKeys]);

  function load() {
    setLoadError(false);
    setKeys(null);
    fetchKeys()
      .then(setKeys)
      .catch(() => { setKeys(null); setLoadError(true); });
  }

  function statusMessage(status: number): string {
    if (status === 401) return tx("api_error_session");
    if (status === 403) return tx("api_error_plan");
    return tx("api_error_generic");
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim().slice(0, 100);
    if (!trimmed) {
      setFormError(tx("api_name_required"));
      return;
    }
    let expiresAt: string | undefined;
    if (expiry) {
      const parsed = new Date(`${expiry}T23:59:59.999`);
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
        setFormError(tx("api_expiry_past"));
        return;
      }
      expiresAt = parsed.toISOString();
    }
    setCreating(true);
    setFormError(null);
    try {
      const response = await fetch("/api/api-keys", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(expiresAt ? { name: trimmed, expiresAt } : { name: trimmed }),
      });
      if (!response.ok) {
        if (response.status === 403) setPlanGated(true);
        setFormError(statusMessage(response.status));
        return;
      }
      const body = (await response.json()) as { key?: ApiKeyRow; secret?: string };
      if (body.key) {
        setKeys((current) => [
          { last_used_at: null, revoked_at: null, ...body.key } as ApiKeyRow,
          ...(current ?? []),
        ]);
      }
      setName("");
      setExpiry("");
      setCopied(false);
      setSecretVisible(false);
      setNewSecret(typeof body.secret === "string" ? body.secret : null);
    } catch {
      setFormError(tx("api_error_generic"));
    } finally {
      setCreating(false);
    }
  }

  async function handleCopy() {
    if (!newSecret) return;
    try {
      await navigator.clipboard.writeText(newSecret);
      setCopied(true);
    } catch {
      // Clipboard unavailable (permissions/insecure context): reveal + select for manual copy.
      setSecretVisible(true);
      requestAnimationFrame(() => secretInputRef.current?.select());
    }
  }

  function dismissSecret() {
    setNewSecret(null);
    setSecretVisible(false);
    setCopied(false);
  }

  async function handleRevoke(id: string) {
    setRevokingId(id);
    setActionError(null);
    try {
      const response = await fetch("/api/api-keys", {
        method: "DELETE",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) {
        setActionError(statusMessage(response.status));
        return;
      }
      setKeys((current) =>
        (current ?? []).map((row) =>
          row.id === id ? { ...row, revoked_at: new Date().toISOString() } : row,
        ),
      );
      setConfirmRevokeId(null);
    } catch {
      setActionError(tx("api_error_generic"));
    } finally {
      setRevokingId(null);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="account-section" id="api-keys" aria-labelledby="api-keys-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="account-card-head">
          <div className="account-icon-shell"><KeyRound className="size-5" /></div>
          <div>
            <h2 className="account-panel-title" id="api-keys-title">{tx("api_title")}</h2>
            <p className="account-panel-subtitle">{tx("api_sub")}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
          <ShieldCheck className="size-3.5" />{tx("api_business_badge")}
        </span>
      </div>

      {planGated ? (
        <div className="mt-5 rounded-2xl border border-border bg-surface/70 p-4 sm:p-5">
          <div className="flex items-start gap-4">
            <div className="crm-empty-symbol shrink-0"><Lock className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{tx("api_gate_title")}</p>
              <p className="mt-1 max-w-2xl text-sm text-muted">{tx("api_gate_sub")}</p>
              <Button asChild className="mt-4"><Link to="/pricing">{tx("api_gate_cta")}</Link></Button>
            </div>
          </div>
        </div>
      ) : (
        <form className="mt-5 rounded-2xl border border-border bg-surface/70 p-4 sm:p-5" onSubmit={(event) => void handleCreate(event)}>
          <p className="text-sm font-semibold">{tx("api_create")}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="api-key-name">{tx("api_name")}</label>
              <Input
                id="api-key-name"
                className="mt-1.5"
                value={name}
                maxLength={100}
                placeholder={tx("api_name_placeholder")}
                autoComplete="off"
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="api-key-expiry">{tx("api_expiry")}</label>
              <Input
                id="api-key-expiry"
                className="mt-1.5"
                type="date"
                min={today}
                value={expiry}
                onChange={(event) => setExpiry(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={creating}>
              <Plus className="size-4" />{creating ? tx("api_creating") : tx("api_create_btn")}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">{tx("api_expiry_hint")}</p>
          {formError ? <p role="alert" className="mt-3 text-sm text-danger">{formError}</p> : null}
        </form>
      )}

      {newSecret ? (
        <div role="alert" className="mt-4 rounded-2xl border border-ok/40 bg-surface p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 font-semibold"><Check className="size-4 text-ok" />{tx("api_secret_title")}</p>
              <p className="mt-1 max-w-2xl text-sm text-muted">{tx("api_secret_sub")}</p>
            </div>
            <button type="button" aria-label={tx("api_done")} onClick={dismissSecret} className="grid size-10 shrink-0 place-items-center rounded-md border border-border hover:border-accent">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Input
              ref={secretInputRef}
              className="min-w-0 flex-1 font-mono text-xs"
              type={secretVisible ? "text" : "password"}
              value={newSecret}
              readOnly
              aria-label={tx("api_title")}
              autoComplete="off"
              spellCheck={false}
              onFocus={(event) => event.target.select()}
            />
            <Button type="button" variant="outline" onClick={() => setSecretVisible((visible) => !visible)} aria-pressed={secretVisible}>
              {secretVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              {secretVisible ? tx("api_hide") : tx("api_show")}
            </Button>
            <Button type="button" onClick={() => void handleCopy()}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? tx("api_copied") : tx("api_copy")}
            </Button>
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={dismissSecret}>{tx("api_done")}</Button>
        </div>
      ) : null}

      <h3 className="mt-6 text-sm font-semibold">{tx("api_list")}</h3>
      {actionError ? <p role="alert" className="mt-2 text-sm text-danger">{actionError}</p> : null}
      {loadError ? (
        <div className="crm-empty-state mt-3">
          <div className="crm-empty-symbol"><KeyRound className="size-5" /></div>
          <p className="mt-3 font-semibold">{tx("api_load_error")}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={load}>
            <RotateCcw className="size-4" />{tx("api_retry")}
          </Button>
        </div>
      ) : keys === null ? (
        <div className="mt-3 h-24 animate-pulse rounded-2xl border border-border bg-surface" aria-label={tx("api_loading")} />
      ) : keys.length === 0 ? (
        <div className="crm-empty-state mt-3">
          <div className="crm-empty-symbol"><KeyRound className="size-5" /></div>
          <p className="mt-3 font-semibold">{tx("api_empty")}</p>
          <p className="mt-1 max-w-md text-sm text-muted">{tx("api_empty_sub")}</p>
        </div>
      ) : (
        <div className="account-table-wrap mt-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="px-3 py-3">{tx("api_name")}</th>
                <th className="px-3 py-3">{tx("api_prefix")}</th>
                <th className="px-3 py-3">{tx("api_created")}</th>
                <th className="px-3 py-3">{tx("api_last_used")}</th>
                <th className="px-3 py-3">{tx("api_expires")}</th>
                <th className="px-3 py-3">{tx("status")}</th>
                <th className="px-3 py-3"><span className="sr-only">{tx("api_revoke")}</span></th>
              </tr>
            </thead>
            <tbody>
              {keys.map((row) => {
                const state = keyState(row);
                return (
                  <tr key={row.id} className="border-b border-border">
                    <td className="px-3 py-3 font-medium">{row.name}</td>
                    <td className="px-3 py-3 font-mono text-xs whitespace-nowrap">{row.key_prefix}…</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted">{formatDate(lang, row.created_at) ?? "—"}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted">{formatDate(lang, row.last_used_at) ?? tx("api_never")}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted">{formatDate(lang, row.expires_at) ?? tx("api_no_expiry")}</td>
                    <td className="px-3 py-3">
                      <span className={`crm-stage-pill ${state === "active" ? "border-ok/40 text-ok" : "border-danger/40 text-danger"}`}>
                        {state === "active" ? tx("api_active") : state === "revoked" ? tx("api_revoked") : tx("api_expired")}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-right">
                      {state === "active" ? (
                        confirmRevokeId === row.id ? (
                          <span className="inline-flex flex-wrap items-center justify-end gap-2">
                            <span className="text-xs text-muted">{tx("api_revoke_confirm")}</span>
                            <Button type="button" variant="danger" size="sm" disabled={revokingId === row.id} onClick={() => void handleRevoke(row.id)}>
                              {revokingId === row.id ? tx("api_revoking") : tx("api_revoke")}
                            </Button>
                            <Button type="button" variant="outline" size="sm" disabled={revokingId === row.id} onClick={() => setConfirmRevokeId(null)}>
                              {tx("api_revoke_cancel")}
                            </Button>
                          </span>
                        ) : (
                          <Button type="button" variant="outline" size="sm" onClick={() => setConfirmRevokeId(row.id)}>
                            <Trash2 className="size-4" />{tx("api_revoke")}
                          </Button>
                        )
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
