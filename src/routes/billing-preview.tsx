import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRICING } from "@/lib/peppol/pricing";
import { useAuth } from "@/lib/auth/local";

export const Route = createFileRoute("/billing-preview")({ component: BillingPreviewPage });
type Interval = "month" | "year";
type Step = "plans" | "checkout" | "success";

function BillingPreviewPage() {
  const { user, hydrated, hydrate } = useAuth();
  const [interval, setInterval] = React.useState<Interval>("month");
  const [step, setStep] = React.useState<Step>("plans");
  const [selectedTier, setSelectedTier] = React.useState<(typeof PRICING.tiers)[number] | null>(null);

  React.useEffect(() => { if (!hydrated) void hydrate(); }, [hydrated, hydrate]);

  if (!hydrated) return <main className="grid min-h-screen place-items-center p-6 text-sm text-muted">Loading billing preview…</main>;

  if (!user) return <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-4 py-12"><div className="w-full rounded-3xl border border-accent/30 bg-accent-soft/40 p-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Admin billing sandbox</p><h1 className="mt-2 font-display text-3xl tracking-tight">Experience the complete billing flow</h1><p className="mt-3 text-sm leading-6 text-muted">Sign in with the designated admin account to test plan selection and simulated checkout. No payment is accepted.</p><Button asChild className="mt-6 w-full"><a href="/login?returnTo=/billing-preview">Sign in to test billing</a></Button></div></main>;

  if (user.role !== "admin") return <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-4 py-12"><div className="w-full rounded-3xl border border-border bg-elevated p-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Admin test mode only</p><h1 className="mt-2 font-display text-3xl tracking-tight">Billing sandbox is restricted</h1><p className="mt-3 text-sm leading-6 text-muted">This environment exposes simulated purchases only to the configured administrator.</p></div></main>;

  if (step === "checkout" && selectedTier) {
    const amount = interval === "year" ? selectedTier.annualPrice : selectedTier.price;
    return <main className="mx-auto max-w-2xl px-4 py-10"><div className="rounded-3xl border border-accent/30 bg-accent-soft/40 p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">SIMULATED CHECKOUT</p><h1 className="mt-2 font-display text-3xl">Complete test payment</h1><p className="mt-2 text-sm text-muted">This is a UI simulation. No Stripe request is made and no money moves.</p></div><div className="mt-6 rounded-3xl border border-border bg-elevated p-6"><div className="flex justify-between gap-4"><div><p className="font-medium">{selectedTier.name}</p><p className="text-sm text-muted">{interval === "year" ? "Annual" : "Monthly"}</p></div><p className="font-display text-2xl">€{amount.toLocaleString("en-IE",{minimumFractionDigits:amount%1?1:0})}</p></div><div className="mt-6 rounded-2xl border border-border bg-surface p-4 text-sm"><p className="font-medium">Test card</p><p className="mt-1 font-mono">4242 4242 4242 4242</p><p className="text-muted">12/30 · 123</p></div><div className="mt-6 flex gap-3"><Button variant="outline" onClick={()=>setStep("plans")}>Back</Button><Button onClick={()=>setTimeout(()=>setStep("success"),300)}>Simulate successful payment</Button></div></div></main>;
  }

  if (step === "success") return <main className="mx-auto max-w-2xl px-4 py-10"><div className="rounded-3xl border border-accent/30 bg-accent-soft/40 p-6"><ShieldCheck className="size-8 text-accent"/><p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent">TEST SUCCESS</p><h1 className="mt-2 font-display text-3xl">Payment flow completed</h1><p className="mt-3 text-sm leading-6 text-muted">Simulation complete. €0 was charged, no Stripe subscription was created, and no production entitlement was changed.</p><div className="mt-6 flex gap-3"><Button asChild><a href="/dashboard">View dashboard</a></Button><Button variant="outline" onClick={()=>setStep("plans")}>Test another plan</Button></div></div></main>;

  const paidTiers = PRICING.tiers.filter(tier => tier.price > 0);
  return <main className="min-h-screen bg-background px-4 py-10 text-fg"><div className="mx-auto max-w-6xl"><div className="rounded-3xl border border-accent/30 bg-accent-soft/40 p-5"><div className="flex items-start gap-3"><Lock className="mt-0.5 size-5 text-accent"/><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Admin billing sandbox</p><h1 className="mt-1 font-display text-3xl tracking-tight">Experience plans and checkout</h1><p className="mt-1 text-sm text-muted">Full UI flow with simulated payment only. Stripe remains OFF.</p></div></div></div><div className="mt-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-muted">Billing period</p><p className="mt-1 text-xs text-muted">EUR pricing from the canonical catalogue.</p></div><div className="grid grid-cols-2 rounded-xl border border-border bg-elevated p-1"><button onClick={()=>setInterval("month")} className={`rounded-lg px-5 py-2 text-sm ${interval==="month"?"bg-accent text-accent-fg":"text-muted"}`}>Monthly</button><button onClick={()=>setInterval("year")} className={`rounded-lg px-5 py-2 text-sm ${interval==="year"?"bg-accent text-accent-fg":"text-muted"}`}>Annual</button></div></div><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{paidTiers.map(tier=>{const amount=interval==="year"?tier.annualPrice:tier.price;return <article key={tier.id} className={`rounded-3xl border bg-elevated p-5 ${tier.popular?"border-accent":"border-border"}`}><h2 className="font-medium">{tier.name}</h2><p className="mt-5 font-display text-3xl">€{amount.toLocaleString("en-IE",{minimumFractionDigits:amount%1?1:0})}<span className="text-sm font-normal text-muted"> / {interval==="year"?"year":"month"}</span></p><p className="mt-4 text-sm text-muted">{tier.invoices} document units/month</p><ul className="mt-5 space-y-2 text-sm text-muted">{tier.features.map(f=><li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent"/>{f}</li>)}</ul><Button className="mt-6 w-full" onClick={()=>{setSelectedTier(tier);setStep("checkout")}}>Test purchase</Button></article>})}</div><div className="mt-6 rounded-2xl border border-border bg-elevated p-5"><div className="flex items-center gap-2"><ShieldCheck className="size-4 text-accent"/><h2 className="font-medium">Safety boundary</h2></div><p className="mt-2 text-sm leading-6 text-muted">Admin sandbox only. Stripe checkout is not invoked, no charge is accepted, no subscription is created, and no paid entitlement is granted.</p></div></div></main>;
}
