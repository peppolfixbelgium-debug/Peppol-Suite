import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePrefs } from "@/lib/peppol/prefs";
import type { Lang } from "@/lib/peppol/i18n";

export const Route = createFileRoute("/reset-password")({ component: ResetPassword });

async function post(path: string, payload: unknown) {
  const response = await fetch(`/api/auth/${path}`, { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Request failed.");
  return data;
}

const copy: Record<Lang, { newTitle: string; resetTitle: string; newSub: string; resetSub: string; newPassword: string; email: string; reset: string; send: string; resetDone: string; linkSent: string; requestFailed: string }> = {
  en: { newTitle: "Set a new password", resetTitle: "Reset your password", newSub: "Choose a new password for your account.", resetSub: "Enter your email and we will send a reset link if the account exists.", newPassword: "New password", email: "Email", reset: "Reset password", send: "Send reset link", resetDone: "Your password was reset. You can now sign in.", linkSent: "If an account exists for that email, a reset link has been sent.", requestFailed: "Request failed." },
  fr: { newTitle: "Définir un nouveau mot de passe", resetTitle: "Réinitialiser votre mot de passe", newSub: "Choisissez un nouveau mot de passe pour votre compte.", resetSub: "Saisissez votre e-mail et nous enverrons un lien de réinitialisation si le compte existe.", newPassword: "Nouveau mot de passe", email: "E-mail", reset: "Réinitialiser le mot de passe", send: "Envoyer le lien de réinitialisation", resetDone: "Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.", linkSent: "Si un compte existe pour cette adresse e-mail, un lien de réinitialisation a été envoyé.", requestFailed: "Échec de la demande." },
  nl: { newTitle: "Nieuw wachtwoord instellen", resetTitle: "Wachtwoord opnieuw instellen", newSub: "Kies een nieuw wachtwoord voor uw account.", resetSub: "Voer uw e-mailadres in. Als het account bestaat, sturen we een resetlink.", newPassword: "Nieuw wachtwoord", email: "E-mail", reset: "Wachtwoord opnieuw instellen", send: "Resetlink versturen", resetDone: "Uw wachtwoord is opnieuw ingesteld. U kunt zich nu aanmelden.", linkSent: "Als er een account voor dit e-mailadres bestaat, is een resetlink verzonden.", requestFailed: "Aanvraag mislukt." },
};

function ResetPassword() {
  const lang = usePrefs((s) => s.lang);
  const text = copy[lang];
  const navigate = useNavigate();
  const token = new URLSearchParams(window.location.search).get("token") ?? "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (token) {
        await post("password-reset/complete", { token, password });
        setMessage(text.resetDone);
        setTimeout(() => void navigate({ to: "/login" }), 700);
      } else {
        await post("password-reset/request", { email });
        setMessage(text.linkSent);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : text.requestFailed);
    } finally {
      setBusy(false);
    }
  }

  return <main className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-4 py-12"><div className="w-full rounded-2xl border border-border bg-elevated p-6"><h1 className="font-display text-3xl tracking-tight">{token ? text.newTitle : text.resetTitle}</h1><p className="mt-2 text-sm text-muted">{token ? text.newSub : text.resetSub}</p><form className="mt-6 grid gap-3" onSubmit={submit}>{token ? <label className="grid gap-1 text-sm">{text.newPassword}<Input type="password" minLength={12} required value={password} onChange={e => setPassword(e.target.value)} /></label> : <label className="grid gap-1 text-sm">{text.email}<Input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>}{error && <p className="text-sm text-danger">{error}</p>}{message && <p className="text-sm text-accent">{message}</p>}<Button disabled={busy}>{token ? text.reset : text.send}</Button></form></div></main>;
}
