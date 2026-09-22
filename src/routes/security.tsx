import { createFileRoute } from "@tanstack/react-router";
import { usePrefs } from "@/lib/peppol/prefs";
import type { Lang } from "@/lib/peppol/i18n";

export const Route = createFileRoute("/security")({ component: Security });

const copy: Record<Lang, { title: string; paragraphs: string[] }> = {
  en: {
    title: "Security",
    paragraphs: [
      "PDF parsing is client-side. The worker script is served from this origin. Password-protected and corrupt files are rejected with a readable error.",
      "Accounts are isolated: conversion history is scoped to the signed-in user on the server. We never accept a client-supplied user id.",
      "Generated XML is a file you download. Delivering it on the Peppol network requires your own Access Point credentials — we do not hold them and we cannot impersonate a certified AP.",
      "Transport is HTTPS in production. Report security issues rather than posting invoice samples that contain personal data."
    ]
  },
  fr: {
    title: "Sécurité",
    paragraphs: [
      "L’analyse des PDF est effectuée côté client. Le script worker est servi depuis cette origine. Les fichiers protégés par mot de passe et les fichiers corrompus sont refusés avec un message lisible.",
      "Les comptes sont isolés : l’historique des conversions est associé à l’utilisateur connecté côté serveur. Nous n’acceptons jamais un identifiant utilisateur fourni par le client.",
      "Le XML généré est un fichier que vous téléchargez. Pour le transmettre sur le réseau Peppol, vous avez besoin de vos propres identifiants de point d’accès ; nous ne les détenons pas et ne pouvons pas usurper l’identité d’un point d’accès certifié.",
      "La transmission utilise HTTPS en production. Signalez les problèmes de sécurité au lieu de publier des exemples de factures contenant des données personnelles."
    ]
  },
  nl: {
    title: "Beveiliging",
    paragraphs: [
      "PDF-verwerking gebeurt aan de clientzijde. Het worker-script wordt vanaf deze origin aangeboden. Bestanden met een wachtwoord en beschadigde bestanden worden geweigerd met een duidelijke foutmelding.",
      "Accounts zijn van elkaar gescheiden: de conversiegeschiedenis is op de server gekoppeld aan de aangemelde gebruiker. We accepteren nooit een door de client aangeleverd gebruikers-ID.",
      "De gegenereerde XML is een bestand dat u downloadt. Voor verzending via het Peppol-netwerk hebt u uw eigen toegangsgegevens van een Access Point nodig; wij bewaren die niet en kunnen ons niet voordoen als een gecertificeerd Access Point.",
      "In productie gebruikt de verbinding HTTPS. Meld beveiligingsproblemen in plaats van factuurvoorbeelden met persoonsgegevens te publiceren."
    ]
  }
};

function Security() {
  const lang = usePrefs((s) => s.lang);
  const content = copy[lang];
  return <main className="mx-auto max-w-3xl px-4 py-12"><h1 className="font-display text-4xl tracking-tight">{content.title}</h1><div className="mt-8 space-y-4 text-sm leading-relaxed text-muted">{content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></main>;
}
