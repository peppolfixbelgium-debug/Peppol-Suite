import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, CreditCard, Download, FileClock, Gauge, KeyRound, LayoutDashboard, LogOut, Settings, ShieldCheck, Sparkles, Trash2, UserRound, Users, X, Zap } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { deleteConversionHistory, listConversions, type ConversionRow } from "@/lib/peppol/conversions";
import { PRICING } from "@/lib/peppol/pricing";
import { t, type Lang } from "@/lib/peppol/i18n";
import { pageText } from "@/lib/peppol/page-copy";
import { usePrefs } from "@/lib/peppol/prefs";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";
import { ActivationChecklist } from "@/components/activation-checklist";
import { ApiKeysPanel } from "@/components/api-keys-panel";
import { useModalDialog } from "@/components/use-modal-dialog";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });
type Usage = { conversions: { used: number; limit: number }; bulk: { used: number; limit: number }; adminTestMode?: boolean };
type DashboardTab = "overview" | "history" | "usage-plan" | "clients-review" | "api-keys" | "settings";
const DASHBOARD_TABS: { id: DashboardTab; labelKey: string }[] = [
  { id: "overview", labelKey: "tab_overview" },
  { id: "history", labelKey: "tab_history" },
  { id: "usage-plan", labelKey: "tab_usage_plan" },
  { id: "clients-review", labelKey: "tab_clients_review" },
  { id: "api-keys", labelKey: "tab_api_keys" },
  { id: "settings", labelKey: "tab_settings" },
];
const LEGACY_HASH_TABS: Record<string, DashboardTab> = {
  profile: "settings", security: "settings", subscription: "usage-plan", usage: "usage-plan",
  history: "history", "firm-queue": "clients-review",
};
function tabFromHash(): DashboardTab {
  if (typeof window === "undefined") return "overview";
  const hash = window.location.hash.replace(/^#/, "");
  if (DASHBOARD_TABS.some((tab) => tab.id === hash)) return hash as DashboardTab;
  return LEGACY_HASH_TABS[hash] ?? "overview";
}
function tabIcon(id: DashboardTab) {
  const cls = "size-4";
  if (id === "overview") return <LayoutDashboard className={cls} aria-hidden="true" />;
  if (id === "history") return <FileClock className={cls} aria-hidden="true" />;
  if (id === "usage-plan") return <Gauge className={cls} aria-hidden="true" />;
  if (id === "clients-review") return <Users className={cls} aria-hidden="true" />;
  if (id === "api-keys") return <KeyRound className={cls} aria-hidden="true" />;
  return <Settings className={cls} aria-hidden="true" />;
}
function escapeCsv(value: string): string { return `"${value.replaceAll('"', '""')}"`; }
function exportConversions(rows: ConversionRow[]) { const header = ["invoice_id", "supplier", "customer", "total", "currency", "status", "issue_count", "created_at"]; const body = rows.map((row) => [row.invoice_id,row.supplier,row.customer,row.total,row.currency,row.status,String(row.issue_count),row.created_at].map(escapeCsv).join(",")); const csv = [header.join(","), ...body].join("\n"); const blob = new Blob([csv], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "peppol-suite-conversion-history.csv"; anchor.click(); URL.revokeObjectURL(url); }
function planName(planId: string): string { if (planId === "business") return "Business"; if (planId === "pro" || planId === "paid") return "Pro"; return "Free"; }
function planDetails(planId: string) { return PRICING.tiers.find((tier) => tier.id === planId) ?? PRICING.tiers[0]; }
const LOCALES: Record<Lang, string> = { en: "en-GB", fr: "fr-BE", nl: "nl-BE" };
function statusLabel(lang: Lang, row: ConversionRow): string {
  if (row.status === "ok" && Number(row.issue_count ?? 0) === 0) return lang === "fr" ? "Prêt" : lang === "nl" ? "Klaar" : "Ready";
  if (row.status === "issues" || Number(row.issue_count ?? 0) > 0) return lang === "fr" ? "À vérifier" : lang === "nl" ? "Te controleren" : "Needs review";
  return lang === "fr" ? "Inconnu" : lang === "nl" ? "Onbekend" : "Unknown";
}
function statusTone(row: ConversionRow): string {
  if (row.status === "ok" && Number(row.issue_count ?? 0) === 0) return "border-ok/40 text-ok";
  if (row.status === "issues" || Number(row.issue_count ?? 0) > 0) return "border-danger/40 text-danger";
  return "";
}
function formatRowDate(lang: Lang, value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium" }).format(date);
}
function formatRowTotal(lang: Lang, row: ConversionRow): string {
  const amount = Number(row.total);
  if (!row.total || Number.isNaN(amount)) return row.total || "—";
  try {
    return new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: row.currency || "EUR" }).format(amount);
  } catch {
    return `${row.currency} ${row.total}`.trim();
  }
}
function UsageCard({ label, used, limit, remainingLabel, locale }: { label: string; used: number; limit: number; remainingLabel: string; locale: string }) {
  const remaining = Math.max(0, limit - used);
  const percent = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <div className="usage-meter-card">
      <div className="flex items-start gap-3">
        <div className="account-icon-shell"><Zap className="size-4" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-sm font-semibold">{label}</p>
            <p className="font-mono text-xs text-muted">{used.toLocaleString(locale)} / {limit.toLocaleString(locale)}</p>
          </div>
          <div className="usage-meter-track mt-3" aria-hidden="true"><div className="usage-meter-fill" style={{ width: `${percent}%` }} /></div>
          <p className="mt-2 text-xs text-muted">{remaining.toLocaleString(locale)} {remainingLabel}</p>
        </div>
      </div>
    </div>
  );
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
  const [rows, setRows] = useState<ConversionRow[]>([]); const [historyFilter, setHistoryFilter] = useState<"all" | "review" | "ready">("all"); const [usage, setUsage] = useState<Usage | null>(null); const [deleting, setDeleting] = useState(false); const [confirmingDelete, setConfirmingDelete] = useState(false); const [actionError, setActionError] = useState<string | null>(null); const [signingOut, setSigningOut] = useState(false); const [daysUntilReset, setDaysUntilReset] = useState(1); const deleteDialogRef = useModalDialog<HTMLElement>(confirmingDelete, () => { if (!deleting) setConfirmingDelete(false); }, { lockScroll: true });
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => tabFromHash());
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { const onHashChange = () => setActiveTab(tabFromHash()); window.addEventListener("hashchange", onHashChange); return () => window.removeEventListener("hashchange", onHashChange); }, []);
  function selectTab(tab: DashboardTab, focus = false) { setActiveTab(tab); window.history.replaceState(null, "", `#${tab}`); if (focus) tabRefs.current[DASHBOARD_TABS.findIndex((entry) => entry.id === tab)]?.focus(); }
  function handleTabKeyDown(event: React.KeyboardEvent, index: number) { let next: number | null = null; if (event.key === "ArrowRight") next = (index + 1) % DASHBOARD_TABS.length; else if (event.key === "ArrowLeft") next = (index - 1 + DASHBOARD_TABS.length) % DASHBOARD_TABS.length; else if (event.key === "Home") next = 0; else if (event.key === "End") next = DASHBOARD_TABS.length - 1; if (next === null) return; event.preventDefault(); selectTab(DASHBOARD_TABS[next].id, true); }
  useEffect(() => { if (!user) return; void listConversions().then(setRows).catch(() => setRows([])); void fetch("/api/usage", { credentials: "include" }).then(async (response) => { if (!response.ok) throw new Error("Unable to load usage."); return response.json() as Promise<Usage>; }).then(setUsage).catch(() => setUsage(null)); }, [user]);
  useEffect(() => { const updateResetCountdown = () => { const now = new Date(); const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1); setDaysUntilReset(Math.max(1, Math.ceil((nextMonth.getTime() - now.getTime()) / 86400000))); }; updateResetCountdown(); const timer = window.setInterval(updateResetCountdown, 60000); return () => window.clearInterval(timer); }, []);
  async function handleDeleteHistory() { setDeleting(true); setActionError(null); try { await deleteConversionHistory(); setRows([]); setConfirmingDelete(false); } catch { setConfirmingDelete(false); setActionError(tx("delete_error")); } finally { setDeleting(false); } }
  async function handleSignOut() { setSigningOut(true); setActionError(null); try { await signOut(); await navigate({ to: "/" }); } catch { setActionError(tx("signout_error")); } finally { setSigningOut(false); } }
const reviewRows = rows.filter((row) => Number(row.issue_count ?? 0) > 0 || row.status === "issues"); const visibleRows = historyFilter === "review" ? reviewRows : historyFilter === "ready" ? rows.filter((row) => Number(row.issue_count ?? 0) === 0 && row.status !== "issues") : rows; const displayPlan = user ? tx(planName(user.planId).toLowerCase()) : tx("free"); const tier = useMemo(() => user ? planDetails(user.planId) : PRICING.tiers[0], [user]); const hasUsedSomething = Boolean(usage && (usage.conversions.used > 0 || usage.bulk.used > 0)); const isFree = user?.planId === "free" || user?.planId === undefined; const readyRows = rows.filter((row) => Number(row.issue_count ?? 0) === 0 && row.status !== "issues"); const clientCount = new Set(rows.map((row) => row.customer.trim()).filter(Boolean)).size; const apiEligible = user?.planId === "business" || user?.role === "admin";
   if (!hydrated) return <main className="page-frame"><div className="h-48 animate-pulse rounded-3xl border border-border bg-surface" /></main>;
   if (!user) return <main className="access-screen"><section className="access-screen-card"><div className="crm-empty-symbol mx-auto"><UserRound className="size-6" /></div><h1 className="mt-5 font-display text-3xl">{t(lang, "login_title")}</h1><p className="mt-2 text-muted">{t(lang, "login_sub")}</p><Button asChild className="mt-6"><Link to="/login">{t(lang, "nav_login")}</Link></Button></section></main>;

   return <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 account-dashboard">
     <section className="dashboard-hero">
       <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,.34fr)]">
         <div className="min-w-0">
           <p className="eyebrow">{tx("title")}</p>
           <h1 className="dashboard-hero-title mt-4">{tx("welcome")}{user.name ? `, ${user.name}` : ""}.</h1>
           <p className="dashboard-hero-subtitle">{tx("sub")}</p>
           <div className="dashboard-action-row">
             <Button asChild size="lg"><Link to="/converter">{tx("convert")} <ArrowRight className="size-4" /></Link></Button>
             <Button asChild size="lg" variant="outline"><Link to="/bulk">{tx("bulk")} <ArrowRight className="size-4" /></Link></Button>
           </div>
         </div>
         <div className="dashboard-plan-spotlight">
           <div className="flex items-center justify-between gap-3">
             <div className="account-icon-shell"><CreditCard className="size-5" /></div>
             <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold">{displayPlan}</span>
           </div>
           <p className="mt-5 text-xs font-bold uppercase tracking-[.15em] text-muted">{tx("subscription")}</p>
           <p className="mt-1 font-display text-2xl">{tier.localized[lang].name} {tx("plan")}</p>
           <p className="mt-1 text-sm text-muted">{isFree ? tx("no_billing") : tx("billing_prepared")}</p>
           <div className="mt-5 h-px bg-border" />
           <div className="mt-4 flex items-center gap-2 text-xs text-muted"><ShieldCheck className="size-4 text-ok" />{user.emailVerified ? tx("verified") : tx("verification_pending")}</div>
         </div>
       </div>
     </section>

     <nav className="page-section-nav dashboard-tabs mt-5" role="tablist" aria-label={lang === "fr" ? "Sections du compte" : lang === "nl" ? "Accountsecties" : "Account sections"}>
       {DASHBOARD_TABS.map((tab, index) => (
         <button key={tab.id} ref={(element) => { tabRefs.current[index] = element; }} type="button" role="tab" id={`dashboard-tab-${tab.id}`} aria-selected={activeTab === tab.id} aria-controls={`dashboard-panel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} data-active={activeTab === tab.id || undefined} onClick={() => selectTab(tab.id)} onKeyDown={(event) => handleTabKeyDown(event, index)}>
           {tabIcon(tab.id)}{tx(tab.labelKey)}
           {tab.id === "clients-review" && reviewRows.length ? <span className="dashboard-tab-badge">{reviewRows.length}</span> : null}
         </button>
       ))}
     </nav>
     {activeTab === "overview" ? <div role="tabpanel" id="dashboard-panel-overview" aria-labelledby="dashboard-tab-overview">
       <div className="mt-5"><ActivationChecklist /></div>
       {isFree && !hasUsedSomething ? <section className="account-section onboarding-panel mt-5">
       <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
         <div className="flex items-start gap-4">
           <div className="crm-empty-symbol shrink-0"><Sparkles className="size-6" /></div>
           <div><p className="section-kicker">{tx("start_ready")}</p><h2 className="mt-2 font-display text-2xl">{tx("first_invoice")}</h2><p className="mt-1 max-w-2xl text-sm text-muted">{tx("start_sub")}</p></div>
         </div>
         <Button asChild size="lg"><Link to="/converter">{tx("start")} <ArrowRight className="size-4" /></Link></Button>
       </div>
     </section> : null}
       <section className="dashboard-stat-grid" aria-label={tx("tab_overview")}>
         {[{ label: tx("stat_conversions"), value: rows.length, tab: "history" as DashboardTab }, { label: tx("stat_ready"), value: readyRows.length, tab: "history" as DashboardTab }, { label: tx("stat_review"), value: reviewRows.length, tab: "clients-review" as DashboardTab }, { label: tx("stat_clients"), value: clientCount, tab: "clients-review" as DashboardTab }].map((stat) => (
           <button key={stat.label} type="button" className="dashboard-stat-card" onClick={() => selectTab(stat.tab)}>
             <span className="dashboard-stat-value">{stat.value.toLocaleString()}</span>
             <span className="dashboard-stat-label">{stat.label}</span>
           </button>
         ))}
       </section>
       <section className="account-section">
         <div className="flex flex-wrap items-start justify-between gap-3">
           <div><h2 className="account-panel-title">{tx("overview_recent")}</h2><p className="account-panel-subtitle">{tx("overview_recent_sub")}</p></div>
           <Button type="button" variant="outline" size="sm" onClick={() => selectTab("history")}>{tx("overview_view_history")} <ArrowRight className="size-4" /></Button>
         </div>
         {rows.length ? <ul className="mt-4 divide-y divide-border">{rows.slice(0, 5).map((row) => <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm"><span className="font-mono text-xs">{row.invoice_id}</span><span className="min-w-0 flex-1 truncate">{row.customer || tx("unknown_client")}</span><span className="whitespace-nowrap text-muted">{formatRowDate(lang, row.created_at)}</span><span className={`crm-stage-pill ${statusTone(row)}`}>{statusLabel(lang, row)}</span></li>)}</ul> : <div className="crm-empty-state mt-4"><div className="crm-empty-symbol"><FileClock className="size-5" /></div><p className="mt-3 font-semibold">{tx("no_history")}</p></div>}
       </section>
       <section className="mt-4 grid gap-4 sm:grid-cols-2">
         <div className="account-panel">
           <div className="account-card-head"><div className="account-icon-shell"><Gauge className="size-5" /></div><div><h2 className="account-panel-title">{tx("tab_usage_plan")}</h2><p className="account-panel-subtitle">{tier.localized[lang].name} {tx("plan")}{usage ? ` · ${usage.conversions.used.toLocaleString()} / ${usage.conversions.limit.toLocaleString()} ${tx("conversions")}` : ""}</p></div></div>
           <Button type="button" variant="outline" className="mt-4" onClick={() => selectTab("usage-plan")}>{tx("overview_usage_cta")} <ArrowRight className="size-4" /></Button>
         </div>
         <div className="account-panel">
           <div className="account-card-head"><div className="account-icon-shell"><KeyRound className="size-5" /></div><div><h2 className="account-panel-title">{tx("api_title")}</h2><p className="account-panel-subtitle">{tx("overview_api_sub")}</p></div></div>
           <Button type="button" variant="outline" className="mt-4" onClick={() => selectTab("api-keys")}>{tx("overview_api_cta")} <ArrowRight className="size-4" /></Button>
         </div>
       </section>
     </div> : null}
     {activeTab === "history" ? <div role="tabpanel" id="dashboard-panel-history" aria-labelledby="dashboard-tab-history"><section className="account-section" id="history">
       <div className="flex flex-wrap items-start justify-between gap-3">
         <div className="account-card-head"><div className="account-icon-shell"><FileClock className="size-5" /></div><div><h2 className="account-panel-title">{tx("history")}</h2><p className="account-panel-subtitle">{tx("history_sub")}</p></div></div>
         <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => exportConversions(rows)} disabled={!rows.length}><Download className="size-4" />{tx("export")}</Button><Button type="button" variant="outline" size="sm" onClick={() => setConfirmingDelete(true)} disabled={deleting || !rows.length}><Trash2 className="size-4" />{deleting ? tx("deleting") : tx("delete")}</Button></div>
       </div>
       <div className="mt-4 flex flex-wrap gap-2"><Button type="button" size="sm" variant={historyFilter === "all" ? "default" : "outline"} onClick={() => setHistoryFilter("all")}>{tx("all")}</Button><Button type="button" size="sm" variant={historyFilter === "review" ? "default" : "outline"} onClick={() => setHistoryFilter("review")}>{tx("needs_review")}</Button><Button type="button" size="sm" variant={historyFilter === "ready" ? "default" : "outline"} onClick={() => setHistoryFilter("ready")}>{tx("ready")}</Button></div>
       {visibleRows.length ? <div className="account-table-wrap mt-4"><table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-muted"><th className="px-3 py-3">{tx("invoice")}</th><th className="px-3 py-3">{lang === "fr" ? "Fournisseur" : lang === "nl" ? "Leverancier" : "Supplier"}</th><th className="px-3 py-3">{lang === "fr" ? "Client" : lang === "nl" ? "Klant" : "Customer"}</th><th className="px-3 py-3 text-right">{lang === "fr" ? "Total" : lang === "nl" ? "Totaal" : "Total"}</th><th className="px-3 py-3">{tx("issues")}</th><th className="px-3 py-3">{lang === "fr" ? "Date" : lang === "nl" ? "Datum" : "Date"}</th><th className="px-3 py-3">{tx("status")}</th></tr></thead><tbody>{visibleRows.map((row) => <tr key={row.id} className="border-b border-border"><td className="px-3 py-3 font-mono text-xs">{row.invoice_id}</td><td className="px-3 py-3">{row.supplier || "—"}</td><td className="px-3 py-3">{row.customer || tx("unknown_client")}</td><td className="px-3 py-3 text-right font-mono text-xs whitespace-nowrap">{formatRowTotal(lang, row)}</td><td className="px-3 py-3">{Number(row.issue_count ?? 0)}</td><td className="px-3 py-3 whitespace-nowrap text-muted">{formatRowDate(lang, row.created_at)}</td><td className="px-3 py-3"><span className={`crm-stage-pill ${statusTone(row)}`} data-stage={row.status}>{statusLabel(lang, row)}</span></td></tr>)}</tbody></table></div> : <div className="crm-empty-state mt-4"><div className="crm-empty-symbol"><FileClock className="size-5" /></div><p className="mt-3 font-semibold">{tx("no_history")}</p><p className="mt-1 max-w-md text-sm text-muted">{tx("history_sub")}</p></div>}
     </section></div> : null}
     {activeTab === "usage-plan" ? <div role="tabpanel" id="dashboard-panel-usage-plan" aria-labelledby="dashboard-tab-usage-plan"><section className="account-grid"><div className="account-panel plan-panel" id="subscription">
         <div className="account-card-head">
           <div className="account-icon-shell"><CreditCard className="size-5" /></div>
           <div className="min-w-0 flex-1"><h2 className="account-panel-title">{tx("subscription")}</h2><p className="account-panel-subtitle">{tx("subscription_sub")}</p></div>
           <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold">{displayPlan}</span>
         </div>
         <div className="plan-feature">
           <div className="flex items-start justify-between gap-3"><div><p className="section-kicker">{tx("plan")}</p><p className="mt-2 font-display text-2xl">{tier.localized[lang].name}</p><p className="mt-1 text-xs text-muted">{tier.price === 0 ? tx("free") : `${new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(tier.price)}/${tx("month")}`}</p></div><span className="rounded-xl border border-border bg-elevated px-3 py-2 text-xs font-semibold">{isFree ? tx("no_billing") : tx("billing_prepared")}</span></div>
           <ul className="mt-5 space-y-3 text-sm">{tier.localized[lang].features.slice(0, 4).map((feature) => <li key={feature} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" />{feature}</li>)}</ul>
         </div>
         <Button asChild className="mt-4 w-full" variant={isFree ? "default" : "outline"}><Link to="/pricing">{isFree ? tx("explore") : tx("options")} <ArrowRight className="size-4" /></Link></Button>
       </div><section className="account-section account-usage-panel" id="usage">
       <div className="flex flex-wrap items-start justify-between gap-3">
         <div className="account-card-head"><div className="account-icon-shell"><Zap className="size-5" /></div><div><h2 className="account-panel-title">{tx("usage")}</h2><p className="account-panel-subtitle">{tx("usage_sub")}</p></div></div>
         <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted"><FileClock className="size-3.5" />{tx("resets")} {daysUntilReset} {daysUntilReset === 1 ? tx("days") : tx("days_plural")}</span>
       </div>
       {usage ? <div className="mt-5 grid gap-3 md:grid-cols-2"><UsageCard label={tx("conversions")} used={usage.conversions.used} limit={usage.conversions.limit} remainingLabel={tx("remaining")} locale={LOCALES[lang]} /><UsageCard label={tx("bulk_docs")} used={usage.bulk.used} limit={usage.bulk.limit} remainingLabel={tx("remaining")} locale={LOCALES[lang]} /></div> : <p className="mt-5 text-sm text-muted">{tx("usage_error")}</p>}
       {usage?.adminTestMode ? <div className="usage-mode-notice"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" /><span>{lang === "fr" ? "Mode de test administrateur : allocations de test élevées. Cela ne modifie pas les limites du forfait pour les utilisateurs ordinaires." : lang === "nl" ? "Beheerder-testmodus: verhoogde testquota. Dit verandert de planlimieten voor gewone gebruikers niet." : "Administrator test mode: elevated test allowances are enabled for QA. This does not change plan limits for ordinary users."}</span></div> : null}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted"><span className="inline-flex items-center gap-1.5"><Zap className="size-3.5" />{tx("each_doc")}</span><span>{tx("separate")}</span></div>
     </section></section></div> : null}
     {activeTab === "clients-review" ? <div role="tabpanel" id="dashboard-panel-clients-review" aria-labelledby="dashboard-tab-clients-review"><section className="account-section" id="firm-queue">
       <div className="flex flex-wrap items-start justify-between gap-3">
         <div><p className="eyebrow">{tx("firm_kicker")}</p><h2 className="mt-2 font-display text-2xl">{tx("firm_queue")}</h2><p className="mt-1 max-w-2xl text-sm text-muted">{tx("firm_queue_sub")}</p></div>
         <Button asChild variant="outline"><Link to="/bulk">{tx("next_batch")} <ArrowRight className="size-4" /></Link></Button>
       </div>
       {rows.length ? <FirmReviewQueue rows={rows} tx={tx} /> : <div className="crm-empty-state mt-5"><div className="crm-empty-symbol"><Sparkles className="size-5" /></div><p className="mt-3 font-semibold">{tx("firm_empty")}</p><p className="mt-1 max-w-md text-sm text-muted">{tx("firm_queue_sub")}</p></div>}
     </section></div> : null}
     {activeTab === "api-keys" ? <div role="tabpanel" id="dashboard-panel-api-keys" aria-labelledby="dashboard-tab-api-keys"><ApiKeysPanel lang={lang} tx={tx} eligible={apiEligible} /></div> : null}
     {activeTab === "settings" ? <div role="tabpanel" id="dashboard-panel-settings" aria-labelledby="dashboard-tab-settings"><section className="account-grid" id="security"><div className="account-panel profile-panel" id="profile">
         <div className="account-card-head">
           <div className="account-icon-shell"><UserRound className="size-5" /></div>
           <div className="min-w-0 flex-1"><h2 className="account-panel-title">{tx("profile")}</h2><p className="account-panel-subtitle">{tx("profile_sub")}</p></div>
           {user.role === "admin" ? <span className="rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">{tx("admin")}</span> : null}
         </div>
         <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border bg-surface/70 p-3">
           <span className="identity-avatar">{(user.name || user.email).slice(0, 1).toUpperCase()}</span>
           <div className="min-w-0"><p className="truncate font-semibold">{user.name || tx("no_provided")}</p><p className="mt-0.5 break-all text-xs text-muted">{user.email}</p></div>
         </div>
         <dl className="account-profile-grid">
           <div className="profile-field"><dt>{tx("name")}</dt><dd>{user.name || tx("no_provided")}</dd></div>
           <div className="profile-field"><dt>{tx("email")}</dt><dd>{user.email}</dd></div>
           <div className="profile-field"><dt>{tx("verification")}</dt><dd className="flex items-center gap-1.5">{user.emailVerified ? <CheckCircle2 className="size-4 text-ok" /> : null}{user.emailVerified ? tx("verified") : tx("not_verified")}</dd></div>
           <div className="profile-field"><dt>{tx("role")}</dt><dd>{user.role === "admin" ? tx("admin") : tx("member")}</dd></div>
         </dl>
         <div className="mt-5 border-t border-border pt-4"><Button type="button" variant="outline" onClick={() => void handleSignOut()} disabled={signingOut}><LogOut className="size-4" />{signingOut ? "…" : tx("signout")}</Button></div>
       </div><div className="account-panel"><div className="account-card-head"><div className="account-icon-shell"><ShieldCheck className="size-5" /></div><div><h2 className="account-panel-title">{tx("security")}</h2><p className="account-panel-subtitle">{tx("security_sub")}</p></div></div><div className="mt-4 flex items-center gap-2 text-sm"><span className={user.emailVerified ? "status-dot status-dot-ok" : "status-dot status-dot-warn"} />{tx("email")}: <span className="font-medium">{user.emailVerified ? tx("verified") : tx("verification_pending")}</span></div></div>
       <div className="account-panel"><div className="account-card-head"><div className="account-icon-shell"><ArrowRight className="size-5" /></div><div><h2 className="account-panel-title">{tx("quick")}</h2><p className="account-panel-subtitle">{lang === "fr" ? "Accès rapide aux outils" : lang === "nl" ? "Snelle toegang tot tools" : "Shortcuts to your tools"}</p></div></div><div className="mt-4 grid gap-2"><Button asChild variant="outline" className="justify-between"><Link to="/validate">{tx("validate")} <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline" className="justify-between"><Link to="/pricing">{tx("compare")} <ArrowRight className="size-4" /></Link></Button></div></div></section></div> : null}
     {actionError ? <div role="alert" className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border border-danger/40 bg-elevated p-4 text-sm shadow-soft"><p className="min-w-0 flex-1">{actionError}</p><button type="button" aria-label={lang === "fr" ? "Fermer" : lang === "nl" ? "Sluiten" : "Dismiss"} onClick={() => setActionError(null)} className="grid size-10 shrink-0 place-items-center rounded-md border border-border hover:border-accent"><X className="size-4" aria-hidden="true" /></button></div> : null}
     {confirmingDelete ? (
       <div className="fixed inset-0 z-50 grid place-items-center bg-fg/40 p-4" onClick={() => { if (!deleting) setConfirmingDelete(false); }}>
         <section ref={deleteDialogRef} tabIndex={-1} role="alertdialog" aria-modal="true" aria-labelledby="delete-history-title" aria-describedby="delete-history-body" className="w-full max-w-md rounded-2xl border border-border bg-elevated p-6 shadow-soft" onClick={(event) => event.stopPropagation()}>
           <div className="crm-empty-symbol"><Trash2 className="size-5" /></div>
           <h2 id="delete-history-title" className="mt-4 font-display text-2xl">{lang === "fr" ? "Supprimer votre historique de conversion ?" : lang === "nl" ? "Uw conversiegeschiedenis verwijderen?" : "Delete your conversion history?"}</h2>
           <p id="delete-history-body" className="mt-2 text-sm text-muted">{lang === "fr" ? `Les ${rows.length} enregistrements de votre historique seront définitivement supprimés. Cette action est irréversible.` : lang === "nl" ? `Alle ${rows.length} vermeldingen in uw geschiedenis worden permanent verwijderd. Dit kan niet ongedaan worden gemaakt.` : `All ${rows.length} entries in your history will be permanently deleted. This cannot be undone.`}</p>
           <div className="mt-6 flex flex-wrap justify-end gap-2">
             <Button type="button" variant="outline" data-autofocus onClick={() => setConfirmingDelete(false)} disabled={deleting}>{lang === "fr" ? "Annuler" : lang === "nl" ? "Annuleren" : "Cancel"}</Button>
             <Button type="button" variant="danger" onClick={() => void handleDeleteHistory()} disabled={deleting}><Trash2 className="size-4" />{deleting ? tx("deleting") : tx("delete")}</Button>
           </div>
         </section>
       </div>
     ) : null}
   </main>;
}
