import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthStory } from "@/components/auth-story";
import { usePrefs } from "@/lib/peppol/prefs";
import type { Lang } from "@/lib/peppol/i18n";

export const Route = createFileRoute("/reset-password")({ component: ResetPassword });

async function post(path: string, payload: unknown, fallbackMessage: string) {
  const response = await fetch(`/api/auth/${path}`, { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(typeof data.error === "string" ? data.error : fallbackMessage) as Error & { code?: string }; error.code = typeof data.code === "string" ? data.code : undefined; throw error; }
  return data;
}

const copy: Record<Lang, { newTitle: string; resetTitle: string; newSub: string; resetSub: string; newPassword: string; email: string; reset: string; send: string; resetDone: string; linkSent: string; requestFailed: string; emailUnavailable: string; signIn: string }> = {
  en: { newTitle: "Set a new password", resetTitle: "Reset your password", newSub: "Choose a new password for your account.", resetSub: "Enter your email and we will send a reset link if the account exists.", newPassword: "New password", email: "Email", reset: "Reset password", send: "Send reset link", resetDone: "Your password was reset. You can now sign in.", linkSent: "If an account exists for that email, a reset link has been sent.", requestFailed: "We could not complete that request just now. Please try again shortly.", emailUnavailable: "Password reset email is not available yet. Please sign in with Google or try again later.", signIn: "Back to sign in" },
  fr: { newTitle: "Définir un nouveau mot de passe", resetTitle: "Réinitialiser votre mot de passe", newSub: "Choisissez un nouveau mot de passe pour votre compte.", resetSub: "Saisissez votre e-mail et nous enverrons un lien de réinitialisation si le compte existe.", newPassword: "Nouveau mot de passe", email: "E-mail", reset: "Réinitialiser le mot de passe", send: "Envoyer le lien de réinitialisation", resetDone: "Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.", linkSent: "Si un compte existe pour cette adresse e-mail, un lien de réinitialisation a été envoyé.", requestFailed: "Nous n’avons pas pu terminer cette demande. Veuillez réessayer dans un instant.", emailUnavailable: "L’e-mail de réinitialisation n’est pas encore disponible. Connectez-vous avec Google ou réessayez plus tard.", signIn: "Retour à la connexion" },
  nl: { newTitle: "Nieuw wachtwoord instellen", resetTitle: "Wachtwoord opnieuw instellen", newSub: "Kies een nieuw wachtwoord voor uw account.", resetSub: "Voer uw e-mailadres in. Als het account bestaat, sturen we een resetlink.", newPassword: "Nieuw wachtwoord", email: "E-mail", reset: "Wachtwoord opnieuw instellen", send: "Resetlink versturen", resetDone: "Uw wachtwoord is opnieuw ingesteld. U kunt zich nu aanmelden.", linkSent: "Als er een account voor dit e-mailadres bestaat, is een resetlink verzonden.", requestFailed: "We konden deze aanvraag niet afronden. Probeer het zo meteen opnieuw.", emailUnavailable: "Wachtwoordreset per e-mail is nog niet beschikbaar. Meld u aan met Google of probeer het later opnieuw.", signIn: "Terug naar aanmelden" },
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
        await post("password-reset-complete", { token, password }, text.requestFailed);
        setMessage(text.resetDone);
        setTimeout(() => void navigate({ to: "/login" }), 700);
      } else {
        await post("password-reset-request", { email }, text.requestFailed);
        setMessage(text.linkSent);
      }
    } catch (e) {
      setError(e instanceof Error && (e as Error & { code?: string }).code === "email_not_configured" ? text.emailUnavailable : e instanceof Error && !token ? text.requestFailed : e instanceof Error ? e.message : text.requestFailed);
    } finally {
      setBusy(false);
    }
  }

  return <main className="page-frame auth-page"><div className="auth-layout"><AuthStory lang={lang} /><section className="auth-card" aria-labelledby="reset-title">
    <div className="auth-card-heading"><span className="auth-eyebrow">PEPPOL SUITE</span><h1 id="reset-title" className="font-display">{token ? text.newTitle : text.resetTitle}</h1><p className="auth-subtitle">{token ? text.newSub : text.resetSub}</p></div>
    <form className="auth-form" onSubmit={submit} aria-busy={busy}>
      {token
        ? <label>{text.newPassword}<Input id="reset-password" type="password" autoComplete="new-password" minLength={12} required value={password} onChange={e => setPassword(e.target.value)} aria-describedby={error ? "reset-feedback" : undefined} /></label>
        : <label>{text.email}<Input id="reset-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} aria-describedby={error ? "reset-feedback" : undefined} /></label>}
      {error && <p id="reset-feedback" className="auth-feedback" role="alert" aria-live="polite">{error}</p>}
      {message && <p id="reset-success" className="auth-feedback auth-feedback-success" role="status" aria-live="polite">{message}</p>}
      <Button disabled={busy}>{token ? text.reset : text.send}</Button>
    </form>
    <p className="auth-support-link"><Link to="/login">{text.signIn}</Link></p>
  </section></div></main>;
}
