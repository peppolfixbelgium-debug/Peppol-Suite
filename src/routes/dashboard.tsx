import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Download, LogOut, ShieldCheck, Trash2, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { deleteConversionHistory, listConversions, type ConversionRow } from "@/lib/peppol/conversions";
import { PRICING } from "@/lib/peppol/pricing";
import { t } from "@/lib/peppol/i18n";
import { pageText } from "@/lib/peppol/page-copy";
import { usePrefs } from "@/lib/peppol/prefs";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";
import { ActivationChecklist } from "@/components/activation-checklist";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });
type Usage = { conversions: { used: number; limit: number }; bulk: { used: number; limit: number }; adminTestMode?: boolean };
function escapeCsv(value: string): string { return `"${value.replaceAll('"', '""')}"`; }
function exportConversions(rows: ConversionRow[]) { const header = ["invoice_id", "supplier", "customer", "total", "currency", "status", "issue_count", "created_at"]; const body = rows.map((row) => [row.invoice_id,row.supplier,row.customer,row.total,row.currency,row.status,String(row.issue_count),row.created_at].map(escapeCsv).join(",")); const csv = [header.join(","), ...body].join("\n"); const blob = new Blob([csv], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "peppol-suite-conversion-history.csv"; anchor.click(); URL.revokeObjectURL(url); }
function planName(planId: string): string { if (planId === "business") return "Business"; if (planId === "pro" || planId === "paid") return "Pro"; return "Free"; }
function planDetails(planId: string) { return PRICING.tiers.find((tier) => tier.id === planId) ?? PRICING.tiers[0]; }
function UsageCard({ label, used, limit, remainingLabel }: { label: string; used: number; limit: number; remainingLabel: string }) { const remaining = Math.max(0, limit - used); const percent = limit > 0 ? Math.min(100, (used / limit) * 100) : 0; return <div className="rounded-xl border border-border bg-surface p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-medium">{label}</p><p className="text-sm text-muted">{used.toLocaleString()} / {limit.toLocaleString()}</p></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-border" aria-hidden="true"><div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} /></div><p className="mt-2 text-xs text-muted">{remaining.toLocaleString()} {remainingLabel}</p></div>; }

function FirmReviewQueue({ rows, tx }: { rows: ConversionRow[]; tx: (key: string) => string }) {
  const [client, setClient] = useState("all");
  const clients = useMemo(() => Array.from(new Set(rows.map((row) => row.customer.trim()).filter(Boolean))).sort(), [rows]);
  const filtered = useMemo(() => client === "all" ? rows : rows.filter((row) => row.customer.trim() === client), [rows, client]);
  const review = filtered.filter((row) => row.status !== "ok");
  const ready = filtered.filter((row) => row.status === "ok");
  return <div className="mt-5">
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-sm font-medium" htmlFor="firm-client-filter">{tx("client_context")}</label>
      <select id="firm-client-filter" value={client} onChange={(event) => setClient(event.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm">
        <option value="all">{tx("all_clients")}</option>
        {clients.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
      <span className="ml-auto text-xs text-muted">{review.length} {tx("needs_review")} · {ready.length} {tx("ready")}</span>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{tx("review_queue")}</p><p className="mt-1 font-display text-2xl">{review.length}</p>{review.slice(0, 3).map((row) => <div key={row.id} className="mt-3 rounded-lg border border-border p-3"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs">{row.invoice_id}</span><span className="text-xs text-muted">{row.issue_count ?? 0} {tx("issues")}</span></div><p className="mt-1 truncate text-sm">{row.customer || tx("unknown_client")}</p></div>)}</div>
      <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{tx("ready_queue")}</p><p className="mt-1 font-display text-2xl">{ready.length}</p>{ready.slice(0, 3).map((row) => <div key={row.id} className="mt-3 rounded-lg border border-border p-3"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs">{row.invoice_id}</span><span className="text-xs text-muted">{tx("ready")}</span></div><p className="mt-1 truncate text-sm">{row.customer || tx("unknown_client")}</p></div>)}</div>
    </div>
  </div>;
}

function FirmReviewQueue({ rows, tx }: { rows: ConversionRow[]; tx: (key: string) => string }) {
  const [client, setClient] = useState("all");
  const clients = useMemo(() => Array.from(new Set(rows.map((row) => row.customer.trim()).filter(Boolean))).sort(), [rows]);
  const filtered = useMemo(() => client === "all" ? rows : rows.filter((row) => row.customer.trim() === client), [rows, client]);
  const review = filtered.filter((row) => row.status !== "ok");
  const ready = filtered.filter((row) => row.status === "ok");
  return <div className="mt-5">
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-sm font-medium" htmlFor="firm-client-filter">{tx("client_context")}</label>
      <select id="firm-client-filter" value={client} onChange={(event) => setClient(event.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm">
        <option value="all">{tx("all_clients")}</option>
        {clients.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
      <span className="ml-auto text-xs text-muted">{review.length} {tx("needs_review")} · {ready.length} {tx("ready")}</span>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{tx("review_queue")}</p><p className="mt-1 font-display text-2xl">{review.length}</p>{review.slice(0, 3).map((row) => <div key={row.id} className="mt-3 rounded-lg border border-border p-3"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs">{row.invoice_id}</span><span className="text-xs text-muted">{row.issue_count ?? 0} {tx("issues")}</span></div><p className="mt-1 truncate text-sm">{row.customer || tx("unknown_client")}</p></div>)}</div>
      <div className="rounded-xl border border-border bg-surface p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{tx("ready_queue")}</p><p className="mt-1 font-display text-2xl">{ready.length}</p>{ready.slice(0, 3).map((row) => <div key={row.id} className="mt-3 rounded-lg border border-border p-3"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs">{row.invoice_id}</span><span className="text-xs text-muted">{tx("ready")}</span></div><p className="mt-1 truncate text-sm">{row.customer || tx("unknown_client")}</p></div>)}</div>
    </div>
  </div>;
}

function Dashboard() {
  const lang = usePrefs((s) => s.lang); const tx = (key: string) => pageText(lang, key); const { user, hydrated, signOut } = useAuth(); const navigate = useNavigate();
  const [rows, setRows] = useState<ConversionRow[]>([]); const [historyFilter, setHistoryFilter] = useState<"all" | "review" | "ready">("all"); const [usage, setUsage] = useState<Usage | null>(null); const [deleting, setDeleting] = useState(false); const [signingOut, setSigningOut] = useState(false); const [daysUntilReset, setDaysUntilReset] = useState(1);
  useEffect(() => { if (!user) return; void listConversions().then(setRows).catch(() => setRows([])); void fetch("/api/usage", { credentials: "include" }).then(async (response) => { if (!response.ok) throw new Error("Unable to load usage."); return response.json() as Promise<Usage>; }).then(setUsage).catch(() => setUsage(null)); }, [user]);
  useEffect(() => { const updateResetCountdown = () => { const now = new Date(); const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1); setDaysUntilReset(Math.max(1, Math.ceil((nextMonth.getTime() - now.getTime()) / 86400000))); }; updateResetCountdown(); const timer = window.setInterval(updateResetCountdown, 60000); return () => window.clearInterval(timer); }, []);
  async function handleDeleteHistory() { if (!window.confirm(lang === "fr" ? "Supprimer votre historique de conversion ?" : lang === "nl" ? "Uw conversiegeschiedenis verwijderen?" : "Delete your conversion history?")) return; setDeleting(true); try { await deleteConversionHistory(); setRows([]); } catch (error) { window.alert(error instanceof Error ? error.message : tx("delete_error")); } finally { setDeleting(false); } }
  async function handleSignOut() { setSigningOut(true); try { await signOut(); await navigate({ to: "/" }); } catch (error) { window.alert(error instanceof Error ? error.message : tx("signout_error")); } finally { setSigningOut(false); } }
const reviewRows = rows.filter((row) => Number(row.issue_count ?? 0) > 0 || row.status === "issues"); const visibleRows = historyFilter === "review" ? reviewRows : historyFilter === "ready" ? rows.filter((row) => Number(row.issue_count ?? 0) === 0 && row.status !== "issues") : rows; const displayPlan = user ? tx(planName(user.planId).toLowerCase()) : tx("free"); const tier = useMemo(() => user ? planDetails(user.planId) : PRICING.tiers[0], [user]); const hasUsedSomething = Boolean(usage && (usage.conversions.used > 0 || usage.bulk.used > 0)); const isFree = user?.planId === "free" || user?.planId === undefined;
  if (!hydrated) return <main className="mx-auto max-w-5xl px-4 py-12"><div className="h-40 animate-pulse rounded-xl bg-surface" /></main>;
  if (!user) return <main className="mx-auto max-w-md px-4 py-20 text-center"><h1 className="font-display text-3xl">{t(lang, "login_title")}</h1><p className="mt-2 text-muted">{t(lang, "login_sub")}</p><Button asChild className="mt-6"><Link to="/login">{t(lang, "nav_login")}</Link></Button></main>;
  return <main className="mx-auto max-w-5xl px-4 py-10">
    <ActivationChecklist />
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{tx("title")}</p><h1 className="mt-1 font-display text-3xl tracking-tight">{tx("welcome")}{user.name ? `, ${user.name}` : ""}.</h1><p className="mt-2 text-muted">{tx("sub")}</p></div><div className="flex gap-2"><Button asChild variant="outline"><Link to="/converter">{tx("convert")}</Link></Button><Button asChild><Link to="/bulk">{tx("bulk")} <ArrowRight className="size-4" /></Link></Button></div></div>
    {isFree && !hasUsedSomething ? <section className="mt-7 rounded-2xl border border-border bg-elevated p-5"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div><p className="text-sm font-semibold text-accent">{tx("start_ready")}</p><h2 className="mt-1 font-display text-2xl">{tx("first_invoice")}</h2><p className="mt-1 max-w-2xl text-sm text-muted">{tx("start_sub")}</p></div><Button asChild><Link to="/converter">{tx("start")} <ArrowRight className="size-4" /></Link></Button></div></section> : null}
    <section className="mt-7 grid gap-4 lg:grid-cols-[1.1fr_.9fr]"><div className="rounded-2xl border border-border bg-elevated p-5"><div className="flex items-start justify-between gap-4"><div><h2 className="font-display text-2xl">{tx("profile")}</h2><p className="mt-1 text-sm text-muted">{tx("profile_sub")}</p></div>{user.role === "admin" ? <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">{tx("admin")}</span> : null}</div><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs uppercase tracking-wide text-muted">{tx("name")}</dt><dd className="mt-1 break-words">{user.name || tx("no_provided")}</dd></div><div><dt className="text-xs uppercase tracking-wide text-muted">{tx("email")}</dt><dd className="mt-1 break-words">{user.email}</dd></div><div><dt className="text-xs uppercase tracking-wide text-muted">{tx("verification")}</dt><dd className="mt-1 flex items-center gap-1.5">{user.emailVerified ? <CheckCircle2 className="size-4 text-accent" /> : null}{user.emailVerified ? tx("verified") : tx("not_verified")}</dd></div><div><dt className="text-xs uppercase tracking-wide text-muted">{tx("role")}</dt><dd className="mt-1">{user.role === "admin" ? tx("admin") : tx("member")}</dd></div></dl><div className="mt-5 border-t border-border pt-4"><Button type="button" variant="outline" onClick={() => void handleSignOut()} disabled={signingOut}><LogOut className="size-4" />{signingOut ? "…" : tx("signout")}</Button></div></div>
      <div className="rounded-2xl border border-border bg-elevated p-5"><div className="flex items-start justify-between gap-4"><div><h2 className="font-display text-2xl">{tx("subscription")}</h2><p className="mt-1 text-sm text-muted">{tx("subscription_sub")}</p></div><span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">{displayPlan}</span></div><div className="mt-5 rounded-xl border border-border bg-surface p-4"><div className="flex items-center justify-between gap-3"><div><p className="font-medium">{tier.localized[lang].name} {tx("plan")}</p><p className="mt-1 text-xs text-muted">{tier.price === 0 ? tx("free") : `€${tier.price.toFixed(2)}/${tx("month")}`}</p></div><span className="text-xs text-muted">{isFree ? tx("no_billing") : tx("billing_prepared")}</span></div><ul className="mt-4 space-y-2 text-sm">{tier.localized[lang].features.slice(0, 4).map((feature) => <li key={feature} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />{feature}</li>)}</ul></div><Button asChild className="mt-4 w-full" variant={isFree ? "default" : "outline"}><Link to="/pricing">{isFree ? tx("explore") : tx("options")} <ArrowRight className="size-4" /></Link></Button></div></section>
    <section className="mt-6 rounded-2xl border border-border bg-elevated p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-2xl">{tx("usage")}</h2><p className="mt-1 text-sm text-muted">{tx("usage_sub")}</p></div><span className="rounded-full border border-border px-3 py-1 text-xs text-muted">{tx("resets")} {daysUntilReset} {daysUntilReset === 1 ? tx("days") : tx("days_plural")}</span></div>{usage ? <div className="mt-5 grid gap-4 md:grid-cols-2"><UsageCard label={tx("conversions")} used={usage.conversions.used} limit={usage.conversions.limit} remainingLabel={tx("remaining")} /><UsageCard label={tx("bulk_docs")} used={usage.bulk.used} limit={usage.bulk.limit} remainingLabel={tx("remaining")} /></div> : <p className="mt-5 text-sm text-muted">{tx("usage_error")}</p>}<div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted"><span className="inline-flex items-center gap-1.5"><Zap className="size-3.5" />{tx("each_doc")}</span><span>{tx("separate")}</span></div></section>
        <section className="mt-6 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-2xl">{tx("history")}</h2><p className="mt-1 text-sm text-muted">{tx("history_sub")}</p></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={() => exportConversions(rows)} disabled={!rows.length}><Download className="size-4" />{tx("export")}</Button><Button type="button" variant="outline" onClick={handleDeleteHistory} disabled={deleting || !rows.length}><Trash2 className="size-4" />{deleting ? tx("deleting") : tx("delete")}</Button></div></div>
      <div className="mt-4 flex flex-wrap gap-2"><Button type="button" variant={historyFilter === "all" ? "default" : "outline"} onClick={() => setHistoryFilter("all")}>{tx("all")}</Button><Button type="button" variant={historyFilter === "review" ? "default" : "outline"} onClick={() => setHistoryFilter("review")}>{tx("needs_review")}</Button><Button type="button" variant={historyFilter === "ready" ? "default" : "outline"} onClick={() => setHistoryFilter("ready")}>{tx("ready")}</Button></div>
      {visibleRows.length ? <div className="mt-4 overflow-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-muted"><th className="px-3 py-2">{tx("invoice")}</th><th className="px-3 py-2">{tx("customer")}</th><th className="px-3 py-2">{tx("status")}</th></tr></thead><tbody>{visibleRows.map((row) => <tr key={row.id} className="border-b border-border"><td className="px-3 py-2 font-mono text-xs">{row.invoice_id}</td><td className="px-3 py-2">{row.customer || tx("unknown_client")}</td><td className="px-3 py-2">{row.status}</td></tr>)}</tbody></table></div> : <p className="mt-4 text-sm text-muted">{tx("no_history")}</p>}
    </section>
<section className="mt-6 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{tx("firm_kicker")}</p><h2 className="mt-1 font-display text-2xl">{tx("firm_queue")}</h2><p className="mt-1 max-w-2xl text-sm text-muted">{tx("firm_queue_sub")}</p></div>
        <Button asChild variant="outline"><Link to="/bulk">{tx("next_batch")}</Link></Button>
      </div>
      {rows.length ? <FirmReviewQueue rows={rows} tx={tx} /> : <div className="mt-5 rounded-xl border border-border bg-surface p-4 text-sm text-muted">{tx("firm_empty")}</div>}
    </section>

    <section className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-border bg-elevated p-5"><div className="flex items-center gap-2"><ShieldCheck className="size-5 text-accent" /><h2 className="font-display text-xl">{tx("security")}</h2></div><p className="mt-2 text-sm text-muted">{tx("security_sub")}</p><div className="mt-4 text-sm">{tx("email")}: <span className="font-medium">{user.emailVerified ? tx("verified") : tx("verification_pending")}</span></div></div><div className="rounded-2xl border border-border bg-elevated p-5"><h2 className="font-display text-xl">{tx("quick")}</h2><div className="mt-4 grid gap-2"><Button asChild variant="outline" className="justify-between"><Link to="/validate">{tx("validate")} <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline" className="justify-between"><Link to="/pricing">{tx("compare")} <ArrowRight className="size-4" /></Link></Button></div></div></section>
    

  </main>;
}
