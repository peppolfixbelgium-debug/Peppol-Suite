import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRICING } from "@/lib/peppol/pricing";

export const Route = createFileRoute("/billing-preview")({ component: BillingPreviewPage });
type Interval = "month" | "year";

function BillingPreviewPage() {
  const [interval, setInterval] = React.useState<Interval>("month");
  return <main className="min-h-screen bg-background px-4 py-10 text-fg">
    <div className="mx-auto max-w-6xl">
      <div className="rounded-3xl border border-accent/30 bg-accent-soft/40 p-5">
        <div className="flex items-start gap-3"><Lock className="mt-0.5 size-5 text-accent"/><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Billing preview</p><h1 className="mt-1 font-display text-3xl tracking-tight">Peppol Suite plans & billing</h1><p className="mt-1 text-sm text-muted">Preview only — payment acceptance is OFF. No charge, subscription, or entitlement change can be made from this page.</p></div></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-muted">Choose a billing view</p><p className="mt-1 text-xs text-muted">European pricing in EUR. Annual prices use the configured annual plan values.</p></div><div className="grid grid-cols-2 rounded-xl border border-border bg-elevated p-1"><button onClick={()=>setInterval("month")} className={`rounded-lg px-5 py-2 text-sm ${interval==="month"?"bg-accent text-accent-fg":"text-muted"}`}>Monthly</button><button onClick={()=>setInterval("year")} className={`rounded-lg px-5 py-2 text-sm ${interval==="year"?"bg-accent text-accent-fg":"text-muted"}`}>Annual</button></div></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PRICING.tiers.map((tier)=>{const amount=interval==="year"?tier.annualPrice:tier.price; return <article key={tier.id} className={`rounded-3xl border bg-elevated p-5 ${tier.popular?"border-accent":"border-border"}`}><div className="flex items-center justify-between"><h2 className="font-medium">{tier.name}</h2>{tier.popular?<span className="rounded-full bg-accent px-2 py-1 text-[10px] font-semibold text-accent-fg">Popular</span>:null}</div><p className="mt-5 font-display text-3xl">€{amount.toLocaleString("en-IE",{minimumFractionDigits:amount%1?1:0})}<span className="text-sm font-normal text-muted"> / {interval==="year"?"year":"month"}</span></p><p className="mt-4 text-sm text-muted">{tier.invoices} document units/month</p><ul className="mt-5 space-y-2 text-sm text-muted">{tier.features.map(f=><li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent"/>{f}</li>)}</ul><Button className="mt-6 w-full" variant="outline" disabled>Payment disabled</Button></article>})}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2"><div className="rounded-2xl border border-border bg-elevated p-5"><div className="flex items-center gap-2"><ShieldCheck className="size-4 text-accent"/><h2 className="font-medium">Payment safety</h2></div><p className="mt-2 text-sm leading-6 text-muted">This preview does not open Stripe checkout, create subscriptions, accept payments, or grant paid entitlements.</p></div><div className="rounded-2xl border border-border bg-elevated p-5"><h2 className="font-medium">Activation remains separate</h2><p className="mt-2 text-sm leading-6 text-muted">The existing Stripe test-mode infrastructure remains non-live. This page is only a visual billing preview.</p></div></div>
    </div>
  </main>;
}
