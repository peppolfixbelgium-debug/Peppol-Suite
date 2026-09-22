import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Plus, Users, AlertTriangle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/local";
import { getSelectedWorkspaceClientId, getWorkspaceClients, saveWorkspaceClients, type WorkspaceClient } from "@/lib/peppol/client-workspace";
import { useAppMode } from "@/lib/peppol/app-mode";
import { usePrefs } from "@/lib/peppol/prefs";
import type { Lang } from "@/lib/peppol/i18n";

export const Route = createFileRoute("/workspace")({ component: WorkspacePage });

const copy: Record<Lang, {
  kicker: string; title: string; sub: string; process: string; storageTitle: string; storageBody: string;
  clients: string; client: string; clientsPlural: string; name: string; email: string; add: string;
  selected: string; noEmail: string; processClient: string; current: string; empty: string; how: string; howBody: string;
  signIn: string; switch: string;
}> = {
  en: {
    kicker: "Accountant / Firm", title: "My Workspace", sub: "Choose a client, then process invoices with the same converter. Your selected client is remembered on this browser/device.",
    process: "Process invoice", storageTitle: "Your workspace is stored only in this browser/device",
    storageBody: "Your client list and selected client are stored locally in this browser. Clearing browser/site data or changing browser/device may remove them. Peppol Suite does not use this workspace as a permanent client database.",
    clients: "Clients", client: "client", clientsPlural: "clients", name: "Client name", email: "Contact email (optional)", add: "Add client",
    selected: "Selected", noEmail: "No contact email", processClient: "Process this client", current: "Currently selected",
    empty: "No clients yet. Add a client before processing client-specific work.", how: "How client assignment works",
    howBody: "You can select a client before upload. After PDF extraction, Peppol Suite may suggest a matching client from invoice information. You always confirm the suggestion, choose another saved client, add a client, or continue without a client.",
    signIn: "Sign in to manage multiple clients.", switch: "Switch to Accountant mode from the header to use client workspace."
  },
  fr: {
    kicker: "Comptable / Cabinet", title: "Mon espace", sub: "Choisissez un client puis traitez ses factures avec le même convertisseur. Le client sélectionné est mémorisé sur ce navigateur/appareil.",
    process: "Traiter une facture", storageTitle: "Votre espace est stocké uniquement dans ce navigateur/appareil",
    storageBody: "Votre liste de clients et le client sélectionné sont stockés localement dans ce navigateur. La suppression des données du site ou le changement de navigateur/appareil peut les supprimer. Peppol Suite n’utilise pas cet espace comme base de clients permanente.",
    clients: "Clients", client: "client", clientsPlural: "clients", name: "Nom du client", email: "E-mail de contact (facultatif)", add: "Ajouter",
    selected: "Sélectionné", noEmail: "Aucun e-mail de contact", processClient: "Traiter ce client", current: "Sélectionné actuellement",
    empty: "Aucun client. Ajoutez-en un avant de traiter un travail spécifique.", how: "Fonctionnement de l’attribution",
    howBody: "Vous pouvez sélectionner un client avant l’import. Après l’extraction du PDF, Peppol Suite peut suggérer un client correspondant aux informations de la facture. Vous confirmez toujours la suggestion, choisissez un autre client, ajoutez un client ou continuez sans client.",
    signIn: "Connectez-vous pour gérer plusieurs clients.", switch: "Passez en mode Comptable depuis l’en-tête pour utiliser l’espace client."
  },
  nl: {
    kicker: "Accountant / Kantoor", title: "Mijn werkruimte", sub: "Kies een klant en verwerk daarna facturen met dezelfde omzetter. Uw geselecteerde klant wordt op deze browser/apparaat onthouden.",
    process: "Factuur verwerken", storageTitle: "Uw werkruimte wordt alleen in deze browser/dit apparaat opgeslagen",
    storageBody: "Uw klantenlijst en geselecteerde klant worden lokaal in deze browser opgeslagen. Het wissen van sitegegevens of het veranderen van browser/apparaat kan ze verwijderen. Peppol Suite gebruikt deze werkruimte niet als permanente klantendatabase.",
    clients: "Klanten", client: "klant", clientsPlural: "klanten", name: "Klantnaam", email: "Contact-e-mail (optioneel)", add: "Klant toevoegen",
    selected: "Geselecteerd", noEmail: "Geen contact-e-mail", processClient: "Deze klant verwerken", current: "Momenteel geselecteerd",
    empty: "Nog geen klanten. Voeg een klant toe voordat u klantwerk verwerkt.", how: "Hoe klanttoewijzing werkt",
    howBody: "U kunt vóór het uploaden een klant selecteren. Na PDF-extractie kan Peppol Suite een overeenkomende klant voorstellen op basis van factuurinformatie. U bevestigt de suggestie altijd, kiest een andere klant, voegt een klant toe of gaat zonder klant verder.",
    signIn: "Meld u aan om meerdere klanten te beheren.", switch: "Schakel via de header naar de Accountantsmodus om de klantwerkruimte te gebruiken."
  }
};

function WorkspacePage() {
  const user = useAuth((s) => s.user);
  const lang = usePrefs((s) => s.lang);
  const tx = copy[lang];
  const { mode } = useAppMode();
  const [refresh, setRefresh] = useState(0);
  void refresh;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const clients = user ? getWorkspaceClients(user.id) : [];
  const selectedClientId = user ? getSelectedWorkspaceClientId(user.id) : null;

  function addClient() {
    const value = name.trim();
    if (!value || !user) return;
    const next = [...clients, { id: crypto.randomUUID(), name: value, email: email.trim() || undefined }];
    saveWorkspaceClients(user.id, next);
    setRefresh((value) => value + 1);
    setName("");
    setEmail("");
  }

  if (!user) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><Users className="mx-auto size-8 text-accent" /><h1 className="mt-4 font-display text-3xl">Accountant Workspace</h1><p className="mt-2 text-muted">{tx.signIn}</p></main>;
  if (mode !== "accountant") return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-3xl">{tx.title}</h1><p className="mt-3 text-muted">{tx.switch}</p></main>;

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{tx.kicker}</p><h1 className="mt-2 font-display text-4xl tracking-tight">{tx.title}</h1><p className="mt-3 max-w-2xl text-muted">{tx.sub}</p></div>
      <Button asChild><Link to="/converter">{tx.process} <ArrowRight className="size-4" /></Link></Button>
    </div>

    <div className="mt-6 rounded-2xl border-2 border-accent/40 bg-accent/5 p-5"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-accent" /><div><p className="text-lg font-bold">{tx.storageTitle}</p><p className="mt-1 text-sm text-muted">{tx.storageBody}</p></div></div></div>

    <section className="mt-6 rounded-2xl border border-border bg-elevated p-5">
      <div className="flex items-center gap-2"><Users className="size-5 text-accent" /><h2 className="font-display text-2xl">{tx.clients}</h2><span className="ml-auto text-xs text-muted">{clients.length} {clients.length === 1 ? tx.client : tx.clientsPlural}</span></div>
      <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><input value={name} onChange={(e)=>setName(e.target.value)} placeholder={tx.name} className="rounded-md border border-border bg-surface px-3 py-2 text-sm" /><input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder={tx.email} className="rounded-md border border-border bg-surface px-3 py-2 text-sm" /><Button onClick={addClient} disabled={!name.trim()}><Plus className="size-4" />{tx.add}</Button></div>

      <div className="mt-5 grid gap-3">
        {clients.length ? clients.map((client: WorkspaceClient) => {
          const selected = client.id === selectedClientId;
          return <article key={client.id} className={`rounded-xl border p-4 ${selected ? "border-accent bg-accent/5" : "border-border bg-surface"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><div className="flex items-center gap-2"><p className="font-semibold break-words">{client.name}</p>{selected ? <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-1 text-[11px] font-semibold text-accent"><Check className="size-3" />{tx.selected}</span> : null}</div><p className="mt-1 text-xs text-muted">{client.email || tx.noEmail}</p></div>
              <span className="text-xs text-muted">{tx.client}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm"><Link to="/converter" search={{ client: client.id }}>{tx.processClient} <ArrowRight className="size-4" /></Link></Button>
              {selected ? <span className="inline-flex items-center rounded-md border border-border px-3 py-2 text-xs text-muted">{tx.current}</span> : null}
            </div>
          </article>;
        }) : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted">{tx.empty}</p>}
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-border bg-surface p-5"><h2 className="font-display text-xl">{tx.how}</h2><p className="mt-2 text-sm text-muted">{tx.howBody}</p></section>
  </main>;
}
