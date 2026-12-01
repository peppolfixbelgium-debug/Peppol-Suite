import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/local";
import { AuthStory } from "@/components/auth-story";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { isPreviewDemoHost } from "@/lib/preview-demo";

export const Route = createFileRoute("/login")({ component: Login });

type Lang = "en" | "fr" | "nl";

function Login() {
  const lang = usePrefs((s) => s.lang);
  const navigate = useNavigate();
  const { signIn, signUp, enterDemo, user } = useAuth();
  const demoPreview = isPreviewDemoHost();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const returnTo = (() => { const value = new URLSearchParams(window.location.search).get("returnTo"); return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard"; })();

  const authCopy: Record<Lang, { google: string; microsoft: string; or: string; forgot: string; accountCreated: string; authFailed: string; serverSide: string; modePrompt: string }> = {
    en: { google: "Continue with Google", microsoft: "Continue with Microsoft", or: "or", forgot: "Forgot password?", accountCreated: "Account created. Check your email to verify your address, then sign in.", authFailed: "Authentication failed", serverSide: "Authentication is handled server-side. Sessions use HttpOnly cookies; passwords are never stored in the browser.", modePrompt: "Already have an account? Sign in" },
    fr: { google: "Continuer avec Google", microsoft: "Continuer avec Microsoft", or: "ou", forgot: "Mot de passe oublié ?", accountCreated: "Compte créé. Vérifiez votre e-mail pour confirmer votre adresse, puis connectez-vous.", authFailed: "Échec de l’authentification", serverSide: "L’authentification est gérée côté serveur. Les sessions utilisent des cookies HttpOnly ; les mots de passe ne sont jamais stockés dans le navigateur.", modePrompt: "Vous avez déjà un compte ? Se connecter" },
    nl: { google: "Doorgaan met Google", microsoft: "Doorgaan met Microsoft", or: "of", forgot: "Wachtwoord vergeten?", accountCreated: "Account aangemaakt. Controleer je e-mail om je adres te verifiëren en meld je daarna aan.", authFailed: "Authenticatie mislukt", serverSide: "Authenticatie wordt server-side verwerkt. Sessies gebruiken HttpOnly-cookies; wachtwoorden worden nooit in de browser opgeslagen.", modePrompt: "Heb je al een account? Aanmelden" },
  };

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      if (mode === "up") { await signUp(name, email, password); setMode("in"); setError(authCopy[lang].accountCreated); return; }
      await signIn(email, password); window.location.assign(returnTo);
    } catch (e) { setError(e instanceof Error ? e.message : authCopy[lang].authFailed); }
    finally { setBusy(false); }
  }

  const toggleMode = () => { setError(null); setMode(mode === "up" ? "in" : "up"); };

  return <main className="page-frame auth-page"><div className="auth-layout"><AuthStory lang={lang} /><section className="auth-card" aria-labelledby="auth-title">
    {demoPreview ? <>
      <div className="auth-card-heading">
        <span className="auth-eyebrow">PEPPOL SUITE · PREVIEW</span>
        <h1 id="auth-title" className="font-display">{user?.isDemo ? "Demo workspace ready" : "Explore Peppol Suite"}</h1>
        <p className="auth-subtitle">Review the dashboard, invoice workflow and Accountant workspace using fictional sample data. This preview does not connect to customer accounts or write to a server.</p>
      </div>
      {user?.isDemo
        ? <Button className="mt-4 w-full" type="button" onClick={() => void navigate({ to: "/dashboard" })}>Open demo workspace</Button>
        : <Button className="mt-4 w-full" type="button" onClick={() => { enterDemo(); void navigate({ to: "/dashboard" }); }}>Enter demo workspace</Button>}
      <p className="auth-security-note">Demo actions are stored only in this browser. Real sign-in, email, payments and database writes are disabled on this preview.</p>
    </> : <>
      <div className="auth-card-heading"><span className="auth-eyebrow">PEPPOL SUITE</span><h1 id="auth-title" className="font-display">{t(lang, "login_title")}</h1><p className="auth-subtitle">{t(lang, "login_sub")}</p></div>
      <button type="button" className="auth-mode-toggle" onClick={toggleMode} aria-label={mode === "up" ? authCopy[lang].modePrompt : t(lang, "signup_with_email")}>{mode === "up" ? authCopy[lang].modePrompt : t(lang, "signup_with_email")}</button>
      <div className="auth-provider-actions"><Button type="button" variant="outline" onClick={() => { window.location.href = "/api/auth/oauth/google/start" }}><span className="auth-google-mark" aria-hidden="true">G</span><span>{authCopy[lang].google}</span></Button><Button type="button" variant="outline" onClick={() => { window.location.href = "/api/auth/oauth/microsoft/start" }}><span className="auth-microsoft-mark" aria-hidden="true"><i /><i /><i /><i /></span><span>{authCopy[lang].microsoft}</span></Button></div>
      <div className="auth-divider"><span>{authCopy[lang].or}</span></div>
      <form className="auth-form" onSubmit={submit} aria-busy={busy}>{mode === "up" && <label className="grid gap-1 text-sm">{t(lang, "login_name")}<Input autoComplete="name" value={name} onChange={e => setName(e.target.value)} required /></label>}<label className="grid gap-1 text-sm">{t(lang, "login_email")}<Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} aria-describedby={error && mode === "in" ? "auth-feedback" : undefined} /></label><label className="grid gap-1 text-sm">{t(lang, "login_password")}<Input id="auth-password" type="password" autoComplete={mode === "up" ? "new-password" : "current-password"} required minLength={12} value={password} onChange={e => setPassword(e.target.value)} aria-describedby={error && mode === "in" ? "auth-feedback" : undefined} /></label>{error && <p id="auth-feedback" className={error === authCopy[lang].accountCreated ? "auth-feedback auth-feedback-success" : "auth-feedback"} role={error === authCopy[lang].accountCreated ? "status" : "alert"} aria-live="polite">{error}</p>}<Button disabled={busy}>{mode === "up" ? t(lang, "signup_with_email") : t(lang, "login_with_email")}</Button>{mode === "in" && <Link to="/reset-password" className="text-center text-sm text-muted underline-offset-4 hover:underline">{authCopy[lang].forgot}</Link>}</form>
      <p className="auth-security-note">{authCopy[lang].serverSide}</p>
    </>}
    </section></div></main>;
}
