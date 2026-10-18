import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Building2, CalendarClock, CircleAlert, ClipboardList, Plus, RefreshCw, Search, Sparkles, Trash2, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/lib/auth/local";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/crm")({ component: CrmPage });
type Lead = { id:string; company_name:string; contact_name:string; email:string; phone:string; website:string; segment:string; source:string; stage:string; notes:string; next_follow_up_at:string|null; created_at:string; updated_at:string };
type Activity = { id:string; lead_id:string; activity_type:string; body:string; created_at:string; company_name:string };
const STAGES = ["Research","Qualified","Contact approved","Contacted","Discovery","Trial","Paid","Lost"];
const SEGMENTS = ["Accountant","Bookkeeper","SME","Freelancer","Integration partner","Other"];
const inputClass = "w-full rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-fg placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";

function CrmPage() {
  const { user, hydrated } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [overdue, setOverdue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [selected, setSelected] = useState("");
  const [mobileDetail, setMobileDetail] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [activityBody, setActivityBody] = useState("");
  const [activityType, setActivityType] = useState("Note");
  const [form, setForm] = useState({ company_name:"", contact_name:"", email:"", phone:"", website:"", segment:"Accountant", source:"Manual", stage:"Research", notes:"", next_follow_up_at:"" });

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/crm", { credentials:"same-origin", headers:{ Accept:"application/json" } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load CRM");
      setLeads(data.leads || []);
      setActivities(data.activities || []);
      setCounts(data.counts || {});
      setOverdue(data.overdue || 0);
      setSelected((old: string) => old || data.leads?.[0]?.id || "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "CRM unavailable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || user?.role !== "admin") return;
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [hydrated, user, refresh]);

  const visible = useMemo(() => leads.filter((lead) =>
    (stageFilter === "All" || lead.stage === stageFilter) &&
    [lead.company_name, lead.contact_name, lead.email, lead.segment].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [leads, stageFilter, query]);
  const active = leads.find((lead) => lead.id === selected) || visible[0] || null;
  const logForActive = activities.filter((activity) => activity.lead_id === active?.id);

  async function mutate(method: string, body: unknown) {
    setError("");
    try {
      const response = await fetch("/api/admin/crm", { method, credentials:"same-origin", headers:{ "content-type":"application/json" }, body:JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "CRM action failed");
      await refresh();
      return data;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "CRM action failed");
      return null;
    }
  }

  async function createLead(event: FormEvent) {
    event.preventDefault();
    const data = await mutate("POST", { ...form, next_follow_up_at:form.next_follow_up_at ? new Date(form.next_follow_up_at).toISOString() : null });
    if (data) {
      setForm({ company_name:"", contact_name:"", email:"", phone:"", website:"", segment:"Accountant", source:"Manual", stage:"Research", notes:"", next_follow_up_at:"" });
      setShowForm(false);
      setSelected(data.lead.id);
      setMobileDetail(true);
    }
  }

  async function addActivity(event: FormEvent) {
    event.preventDefault();
    if (!active || !activityBody.trim()) return;
    const data = await mutate("POST", { action:"activity", lead_id:active.id, activity_type:activityType, body:activityBody });
    if (data) setActivityBody("");
  }

  if (!hydrated) return <main className="page-frame"><div className="h-48 animate-pulse rounded-3xl border border-border bg-surface" /></main>;
  if (!user) return <main className="access-screen"><section className="access-screen-card"><div className="crm-empty-symbol mx-auto"><Users className="size-6" /></div><h1 className="mt-5 font-display text-3xl">Internal CRM</h1><p className="mt-2 text-muted">Sign in with your administrator account.</p><Button asChild className="mt-5"><Link to="/login">Sign in</Link></Button></section></main>;
  if (user.role !== "admin") return <main className="access-screen"><section className="access-screen-card"><div className="crm-empty-symbol mx-auto"><CircleAlert className="size-6" /></div><h1 className="mt-5 font-display text-3xl">Access restricted</h1><p className="mt-2 text-muted">Internal CRM is available to administrators only.</p></section></main>;

  return (
    <main className="page-frame crm-page">
      <section className="crm-hero">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Founder workspace · Admin only</p>
            <h1 className="page-title mt-3">Customer CRM</h1>
            <p className="page-subtitle">A private workspace for prospect research, pipeline stages, activities and follow-ups.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => void refresh()} disabled={loading}><RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} />Refresh</Button>
            <Button onClick={() => setShowForm((value) => !value)}><Plus className="size-4" />{showForm ? "Close form" : "Add lead"}</Button>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-border bg-elevated/70 px-3 py-1.5 text-muted"><span className="crm-activity-dot" />Private admin workspace</span>
          <span className="rounded-full border border-border bg-elevated/70 px-3 py-1.5 text-muted">No automated outreach</span>
        </div>
      </section>

      <section className="crm-stats" aria-label="CRM overview">
        <Metric label="All leads" value={leads.length} icon="leads" />
        <Metric label="Trials" value={counts.Trial || 0} icon="trials" />
        <Metric label="Customers" value={counts.Paid || 0} icon="customers" />
        <Metric label="Overdue follow-ups" value={overdue} icon="overdue" warning={overdue > 0} />
      </section>

      <div className="crm-layout mt-5">
        <section className={"crm-list-panel " + (mobileDetail ? "is-mobile-hidden" : "")}>
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="crm-panel-title">Lead pipeline</h2><p className="mt-1 text-xs text-muted">{leads.length ? visible.length + " shown · " + leads.length + " total" : "Build your first prospect list"}</p></div>
            <span className="rounded-xl border border-border bg-surface px-3 py-2 font-mono text-sm font-semibold">{visible.length.toString().padStart(2, "0")}</span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <label className="relative min-w-0">
              <Search className="absolute left-3 top-3 size-4 text-muted" />
              <input aria-label="Search leads" className={inputClass + " pl-9"} placeholder="Search company or contact" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <select aria-label="Filter by stage" className={inputClass + " sm:w-auto sm:min-w-40"} value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
              <option>All</option>{STAGES.map((stage) => <option key={stage}>{stage}</option>)}
            </select>
          </div>

          {showForm ? <form onSubmit={createLead} className="crm-lead-form mt-4 grid gap-3 rounded-2xl border border-accent/25 bg-accent/5 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><p className="section-kicker">New prospect</p><h3 className="mt-1 font-display text-xl">Add a lead</h3></div>
            <Field label="Company *"><input required maxLength={200} className={inputClass} value={form.company_name} onChange={(event) => setForm({ ...form, company_name:event.target.value })} /></Field>
            <Field label="Contact name"><input className={inputClass} value={form.contact_name} onChange={(event) => setForm({ ...form, contact_name:event.target.value })} /></Field>
            <Field label="Business email"><input type="email" className={inputClass} value={form.email} onChange={(event) => setForm({ ...form, email:event.target.value })} /></Field>
            <Field label="Phone (optional)"><input className={inputClass} value={form.phone} onChange={(event) => setForm({ ...form, phone:event.target.value })} /></Field>
            <Field label="Website"><input placeholder="https://" className={inputClass} value={form.website} onChange={(event) => setForm({ ...form, website:event.target.value })} /></Field>
            <Field label="Segment"><select className={inputClass} value={form.segment} onChange={(event) => setForm({ ...form, segment:event.target.value })}>{SEGMENTS.map((segment) => <option key={segment}>{segment}</option>)}</select></Field>
            <Field label="Stage"><select className={inputClass} value={form.stage} onChange={(event) => setForm({ ...form, stage:event.target.value })}>{STAGES.map((stage) => <option key={stage}>{stage}</option>)}</select></Field>
            <Field label="Next follow-up"><input type="datetime-local" className={inputClass} value={form.next_follow_up_at} onChange={(event) => setForm({ ...form, next_follow_up_at:event.target.value })} /></Field>
            <Field label="Source"><input className={inputClass} value={form.source} onChange={(event) => setForm({ ...form, source:event.target.value })} /></Field>
            <Field label="Notes"><textarea rows={2} maxLength={10000} className={inputClass} value={form.notes} onChange={(event) => setForm({ ...form, notes:event.target.value })} /></Field>
            <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit"><Plus className="size-4" />Save lead</Button><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button></div>
          </form> : null}

          <div className="mt-4 space-y-2.5">
            {visible.map((lead) => <button type="button" key={lead.id} onClick={() => { setSelected(lead.id); setMobileDetail(true); }} className={"crm-lead-row " + (active?.id === lead.id ? "is-selected" : "")}>
              <span className="crm-lead-icon"><Building2 className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2"><span className="break-words font-semibold">{lead.company_name}</span><span className="crm-stage-pill" data-stage={lead.stage}>{lead.stage}</span></span>
                <span className="mt-1 block truncate text-sm text-muted">{lead.contact_name || lead.email || lead.segment}</span>
                <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted"><span>{lead.segment}</span>{lead.next_follow_up_at ? <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5" />{new Date(lead.next_follow_up_at).toLocaleDateString()}</span> : null}</span>
              </span>
              <ArrowRight className="crm-row-next mt-1 size-4 shrink-0 text-muted" />
            </button>)}
            {!visible.length ? <div className="crm-empty-state">
              <div className="crm-empty-symbol"><ClipboardList className="size-6" /></div>
              <h3 className="mt-4 font-display text-xl">{leads.length ? "No matching leads" : "Your pipeline starts here"}</h3>
              <p className="mt-2 max-w-sm text-sm text-muted">{leads.length ? "Try a different search term or pipeline stage." : "Add the first prospect to track research, follow-ups and progress in one place."}</p>
              {!leads.length ? <Button className="mt-5" onClick={() => setShowForm(true)}><Plus className="size-4" />Add your first lead</Button> : null}
            </div> : null}
          </div>
        </section>

        {active ? <section className={"crm-detail-panel " + (mobileDetail ? "is-mobile-visible" : "")}>
          <button type="button" className="crm-back-button mb-4 items-center gap-2 rounded-lg px-1 py-2 text-sm font-semibold text-accent" onClick={() => setMobileDetail(false)}><ArrowLeft className="size-4" />Back to leads</button>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="section-kicker">{active.segment}</p>
              <h2 className="mt-2 break-words font-display text-2xl sm:text-3xl">{active.company_name}</h2>
              <p className="mt-1 text-sm text-muted">{active.contact_name || "Contact not added"}</p>
            </div>
            <button type="button" title="Delete lead" aria-label="Delete lead" className="rounded-xl border border-border bg-surface p-2.5 text-muted transition hover:border-danger/30 hover:text-danger" onClick={async () => { if (confirm("Delete this lead and its activity history?")) { const data = await mutate("DELETE", { id:active.id }); if (data) { setSelected(""); setMobileDetail(false); } } }}><Trash2 className="size-4" /></button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2"><span className="crm-stage-pill" data-stage={active.stage}>{active.stage}</span><span className="text-xs text-muted">Added {new Date(active.created_at).toLocaleDateString()}</span></div>

          <div className="crm-detail-info mt-5">
            <Info label="Email" value={active.email} />
            <Info label="Phone" value={active.phone} />
            <Info label="Website" value={active.website} />
            <Info label="Source" value={active.source} />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Field label="Pipeline stage"><select className={inputClass} value={active.stage} onChange={(event) => void mutate("PATCH", { id:active.id, stage:event.target.value })}>{STAGES.map((stage) => <option key={stage}>{stage}</option>)}</select></Field>
            <Field label="Next follow-up"><input type="datetime-local" className={inputClass} value={active.next_follow_up_at ? new Date(new Date(active.next_follow_up_at).getTime() - new Date(active.next_follow_up_at).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""} onChange={(event) => void mutate("PATCH", { id:active.id, next_follow_up_at:event.target.value ? new Date(event.target.value).toISOString() : null })} /></Field>
          </div>
          <Field label="Notes"><textarea rows={4} className={inputClass} defaultValue={active.notes} key={active.id + active.updated_at} onBlur={(event) => { if (event.target.value !== active.notes) void mutate("PATCH", { id:active.id, notes:event.target.value }); }} /></Field>

          <div className="mt-6 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-3"><div><h3 className="crm-panel-title">Activity timeline</h3><p className="mt-1 text-xs text-muted">Keep every follow-up in context.</p></div><span className="crm-lead-icon"><CalendarClock className="size-4" /></span></div>
            <form onSubmit={addActivity} className="mt-4 grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
              <select aria-label="Activity type" className={inputClass + " sm:w-auto"} value={activityType} onChange={(event) => setActivityType(event.target.value)}>{["Note", "Call", "Email", "Meeting", "Reply"].map((type) => <option key={type}>{type}</option>)}</select>
              <input aria-label="Add activity note" className={inputClass} placeholder="Log a call, meeting, reply or note…" value={activityBody} onChange={(event) => setActivityBody(event.target.value)} />
              <Button type="submit" disabled={!activityBody.trim()} aria-label="Save activity"><Plus className="size-4" /></Button>
            </form>
            <div className="mt-5 space-y-4">
              {logForActive.map((activity) => <article key={activity.id} className="crm-activity-item"><div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted"><span><span className="crm-activity-dot" />{activity.activity_type}</span><time>{new Date(activity.created_at).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-wrap break-words text-sm">{activity.body}</p></article>)}
              {!logForActive.length ? <div className="rounded-xl border border-dashed border-border bg-surface/60 px-4 py-5 text-sm text-muted">No activity yet. Add a note or log your next conversation.</div> : null}
            </div>
          </div>
        </section> : <section className="crm-detail-empty">
          <div><div className="crm-detail-empty-symbol mx-auto"><Sparkles className="size-7" /></div><h2 className="mt-5 font-display text-2xl">A clearer view of every lead</h2><p className="mx-auto mt-2 max-w-sm text-sm text-muted">Select a prospect to see contact details, plan the next follow-up and keep the activity timeline together.</p></div>
        </section>}
      </div>
      {error ? <div role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">{error}</div> : null}
      <p className="mt-5 text-xs leading-relaxed text-muted">Private internal records. Use business contact details only for legitimate B2B discovery. No automated outreach or scraping is enabled.</p>
    </main>
  );
}

function Metric({ label, value, icon, warning = false }: { label:string; value:number; icon:"leads"|"trials"|"customers"|"overdue"; warning?:boolean }) {
  const Icon = icon === "leads" ? Users : icon === "trials" ? Sparkles : icon === "customers" ? Building2 : CalendarClock;
  const percent = Math.min(100, value ? Math.max(12, value * 7) : 4);
  return <article className="crm-metric"><div className="flex items-start justify-between gap-2"><p className="crm-metric-label">{label}</p><span className="crm-metric-icon"><Icon className="size-4" /></span></div><p className={"crm-metric-value " + (warning ? "text-danger" : "")}>{value.toLocaleString()}</p><div className="mt-4 h-1 overflow-hidden rounded-full bg-border/70"><div className={"h-full rounded-full " + (warning ? "bg-danger" : "bg-accent")} style={{ width:percent + "%" }} /></div></article>;
}

function Field({ label, children }: { label:string; children:React.ReactNode }) { return <label className="crm-field-label">{label}<div>{children}</div></label>; }
function Info({ label, value }: { label:string; value:string }) {
  if (!value) return <div className="crm-info-tile"><span className="crm-info-label">{label}</span><span className="crm-info-value text-muted">Not provided</span></div>;
  return <div className="crm-info-tile"><span className="crm-info-label">{label}</span><span className="crm-info-value">{label === "Website" ? <a className="text-accent underline underline-offset-2" href={value} target="_blank" rel="noreferrer">{value}</a> : value}</span></div>;
}
