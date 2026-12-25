import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/local";
import { AuthStory } from "@/components/auth-story";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { PRICING } from "@/lib/peppol/pricing";

export const Route = createFileRoute("/login")({ component: Login });

type Lang = "en" | "fr" | "nl";

function Login() {
  const lang = usePrefs((s) => s.lang);
  const { signIn, signUp } = useAuth();
  const planParam = new URLSearchParams(window.location.search).get("plan");
  const intervalParam = new URLSearchParams(window.location.search).get("interval") === "month" ? "month" : "year";
  const chosenTier = PRICING.tiers.find((tier) => tier.id === planParam && tier.price > 0) ?? null;
  const [mode, setMode] = useState<"in" | "up">(chosenTier ? "up" : "in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const returnTo = (() => { const value = new URLSearchParams(window.location.search).get("returnTo"); return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard"; })();

  const authCopy: Record<Lang, { google: string; microsoft: string; or: string; forgot: string; accountCreated: string; authFailed: string; serverSide: string; modePrompt: string; invalidCredentials: string; accountExists: string; validEmail: string; passwordLength: string; tooMany: string; unavailable: string }> = {
    en: { google: "Continue with Google", microsoft: "Continue with Microsoft", or: "or", forgot: "Forgot password?", accountCreated: "Account created. Check your email to verify your address, then sign in.", authFailed: "Authentication failed", serverSide: "Authentication is handled server-side. Sessions use HttpOnly cookies; passwords are never stored in the browser.", modePrompt: "Already have an account? Sign in", invalidCredentials: "Invalid email or password.", accountExists: "An account with this email already exists.", validEmail: "Enter a valid email address.", passwordLength: "Password must be between 12 and 1024 characters.", tooMany: "Too many requests. Try again later.", unavailable: "Authentication service unavailable. Try again later." },
    fr: { google: "Continuer avec Google", microsoft: "Continuer avec Microsoft", or: "ou", forgot: "Mot de passe oublié ?", accountCreated: "Compte créé. Vérifiez votre e-mail pour confirmer votre adresse, puis connectez-vous.", authFailed: "Échec de l’authentification", serverSide: "L’authentification est gérée côté serveur. Les sessions utilisent des cookies HttpOnly ; les mots de passe ne sont jamais stockés dans le navigateur.", modePrompt: "Vous avez déjà un compte ? Se connecter", invalidCredentials: "E-mail ou mot de passe invalide.", accountExists: "Un compte avec cet e-mail existe déjà.", validEmail: "Saisissez une adresse e-mail valide.", passwordLength: "Le mot de passe doit contenir entre 12 et 1024 caractères.", tooMany: "Trop de demandes. Réessayez plus tard.", unavailable: "Service d’authentification indisponible. Réessayez plus tard." },
    nl: { google: "Doorgaan met Google", microsoft: "Doorgaan met Microsoft", or: "of", forgot: "Wachtwoord vergeten?", accountCreated: "Account aangemaakt. Controleer je e-mail om je adres te verifiëren en meld je daarna aan.", authFailed: "Authenticatie mislukt", serverSide: "Authenticatie wordt server-side verwerkt. Sessies gebruiken HttpOnly-cookies; wachtwoorden worden nooit in de browser opgeslagen.", modePrompt: "Heb je al een account? Aanmelden", invalidCredentials: "Ongeldig e-mailadres of wachtwoord.", accountExists: "Er bestaat al een account met dit e-mailadres.", validEmail: "Voer een geldig e-mailadres in.", passwordLength: "Wachtwoord moet tussen 12 en 1024 tekens lang zijn.", tooMany: "Te veel aanvragen. Probeer het later opnieuw.", unavailable: "Authenticatieservice niet beschikbaar. Probeer het later opnieuw." },
  };

  const planCopy = {
    en: { choosing: (name: string, price: string, period: string) => `You're choosing ${name} — €${price} / ${period}`, body: "Create your account or sign in to continue. Billing isn't open yet, so no payment is taken today and no subscription starts; we'll confirm the plan with you before any charge.", year: "year", month: "month", back: "Compare plans again" },
    fr: { choosing: (name: string, price: string, period: string) => `Vous choisissez ${name} — ${price} € / ${period}`, body: "Créez votre compte ou connectez-vous pour continuer. La facturation n'est pas encore ouverte : aucun paiement aujourd'hui et aucun abonnement ne démarre ; nous confirmerons l'offre avec vous avant tout prélèvement.", year: "an", month: "mois", back: "Comparer à nouveau les offres" },
    nl: { choosing: (name: string, price: string, period: string) => `U kiest ${name} — €${price} / ${period}`, body: "Maak uw account aan of meld u aan om door te gaan. Facturatie is nog niet open, dus vandaag wordt er niets betaald en start er geen abonnement; we bevestigen het plan met u vóór enige betaling.", year: "jaar", month: "maand", back: "Plannen opnieuw vergelijken" },
  } as const;
  const planPrice = chosenTier ? (intervalParam === "year" ? chosenTier.annualPrice : chosenTier.price) : 0;
  const planPriceText = planPrice.toLocaleString({ en: "en-GB", fr: "fr-BE", nl: "nl-BE" }[lang], { minimumFractionDigits: Number.isInteger(planPrice) ? 0 : 2, maximumFractionDigits: 2 });

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      if (mode === "up") { await signUp(name, email, password); setMode("in"); setError(authCopy[lang].accountCreated); return; }
      await signIn(email, password); window.location.assign(returnTo);
    } catch (e) {
      // Server errors are English; map the known ones, never show raw text.
      const server = e instanceof Error ? e.message : "";
      const copy = authCopy[lang];
      setError(
        server === "Invalid email or password." ? copy.invalidCredentials
        : server === "An account with this email already exists." ? copy.accountExists
        : server === "Enter a valid email address." ? copy.validEmail
        : server.startsWith("Password must be between") ? copy.passwordLength
        : server.startsWith("Too many requests") ? copy.tooMany
        : server === "Authentication service unavailable." ? copy.unavailable
        : copy.authFailed,
      );
    }
    finally { setBusy(false); }
  }

  const toggleMode = () => { setError(null); setMode(mode === "up" ? "in" : "up"); };

  return <main className="page-frame auth-page liquid-auth" data-mode={mode}><div className="liquid-auth-band" aria-hidden="true"><span className="liquid-auth-crest" /><span className="liquid-auth-drop liquid-auth-drop-a" /><span className="liquid-auth-drop liquid-auth-drop-b" /></div><div className="auth-layout"><AuthStory lang={lang} /><section className="auth-card" aria-labelledby="auth-title">
    {chosenTier ? <div className="plan-context-banner" role="note"><strong>{planCopy[lang].choosing(chosenTier.localized[lang].name, planPriceText, intervalParam === "year" ? planCopy[lang].year : planCopy[lang].month)}</strong><p>{planCopy[lang].body} <a href="/pricing" className="font-medium text-accent underline-offset-4 hover:underline">{planCopy[lang].back}</a></p></div> : null}
    <div className="auth-card-heading"><span className="auth-eyebrow">PEPPOL SUITE</span><h1 id="auth-title" className="font-display">{mode === "up" ? t(lang, "signup_with_email") : t(lang, "login_title")}</h1><p className="auth-subtitle">{t(lang, "login_sub")}</p></div>
    <button type="button" className="auth-mode-toggle" onClick={toggleMode} aria-label={mode === "up" ? authCopy[lang].modePrompt : t(lang, "signup_with_email")}>{mode === "up" ? authCopy[lang].modePrompt : t(lang, "signup_with_email")}</button>
    <div className="auth-provider-actions"><Button type="button" variant="outline" onClick={() => { window.location.href = "/api/auth/oauth/google/start" }}><span className="auth-google-mark" aria-hidden="true">G</span><span>{authCopy[lang].google}</span></Button><Button type="button" variant="outline" onClick={() => { window.location.href = "/api/auth/oauth/microsoft/start" }}><span className="auth-microsoft-mark" aria-hidden="true"><i /><i /><i /><i /></span><span>{authCopy[lang].microsoft}</span></Button></div>
    <div className="auth-divider"><span>{authCopy[lang].or}</span></div>
    <form className="auth-form" onSubmit={submit} aria-busy={busy}>{mode === "up" && <label className="grid gap-1 text-sm">{t(lang, "login_name")}<Input autoComplete="name" value={name} onChange={e => setName(e.target.value)} required /></label>}<label className="grid gap-1 text-sm">{t(lang, "login_email")}<Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} aria-describedby={error && mode === "in" ? "auth-feedback" : undefined} /></label><label className="grid gap-1 text-sm">{t(lang, "login_password")}<span className="relative block"><Input id="auth-password" type={showPassword ? "text" : "password"} className="pr-20" autoComplete={mode === "up" ? "new-password" : "current-password"} required minLength={12} value={password} onChange={e => setPassword(e.target.value)} aria-describedby={error && mode === "in" ? "auth-feedback" : undefined} /><button type="button" className="absolute right-1 top-1/2 min-h-9 -translate-y-1/2 rounded-md px-2 text-xs font-medium text-accent" aria-pressed={showPassword} onClick={() => setShowPassword(v=>!v)}>{lang === "fr" ? (showPassword ? "Masquer" : "Afficher") : lang === "nl" ? (showPassword ? "Verbergen" : "Tonen") : (showPassword ? "Hide" : "Show")}</button></span></label>{error && <p id="auth-feedback" className={error === authCopy[lang].accountCreated ? "auth-feedback auth-feedback-success" : "auth-feedback"} role={error === authCopy[lang].accountCreated ? "status" : "alert"} aria-live="polite">{error}</p>}<Button disabled={busy}>{mode === "up" ? t(lang, "signup_with_email") : t(lang, "login_with_email")}</Button>{mode === "in" && <Link to="/reset-password" className="flex min-h-11 items-center justify-center rounded-md border border-border text-sm font-medium text-accent underline-offset-4 hover:underline">{authCopy[lang].forgot}</Link>}</form>
    <p className="auth-security-note">{authCopy[lang].serverSide}</p>
    </section></div></main>;
}
