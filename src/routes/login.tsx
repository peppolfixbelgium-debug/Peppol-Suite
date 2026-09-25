import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/local";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";

export const Route = createFileRoute("/login")({ component: Login });

type Lang = "en" | "fr" | "nl";

function Login() {
  const lang = usePrefs((s) => s.lang);
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);\n  const returnTo = (() => { const value = new URLSearchParams(window.location.search).get("returnTo"); return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard"; })();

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

  return <main className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-4 py-12"><div className="w-full rounded-2xl border border-border bg-elevated p-6">
    <h1 className="font-display text-3xl tracking-tight">{t(lang, "login_title")}</h1><p className="mt-2 text-sm text-muted">{t(lang, "login_sub")}</p>
    <button type="button" className="mt-4 w-full text-left text-sm text-muted underline-offset-4 hover:underline" onClick={toggleMode} aria-label={mode === "up" ? authCopy[lang].modePrompt : t(lang, "signup_with_email")}>{mode === "up" ? authCopy[lang].modePrompt : t(lang, "signup_with_email")}</button>
    <div className="mt-6 grid gap-2"><Button type="button" variant="outline" onClick={() => { window.location.href = "/api/auth/oauth/google/start" }}>{authCopy[lang].google}</Button><Button type="button" variant="outline" onClick={() => { window.location.href = "/api/auth/oauth/microsoft/start" }}>{authCopy[lang].microsoft}</Button></div>
    <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-border" /><span>{authCopy[lang].or}</span><span className="h-px flex-1 bg-border" /></div>
    <form className="grid gap-3" onSubmit={submit}>{mode === "up" && <label className="grid gap-1 text-sm">{t(lang, "login_name")}<Input value={name} onChange={e => setName(e.target.value)} required /></label>}<label className="grid gap-1 text-sm">{t(lang, "login_email")}<Input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label><label className="grid gap-1 text-sm">{t(lang, "login_password")}<Input type="password" required minLength={12} value={password} onChange={e => setPassword(e.target.value)} /></label>{error && <p className="text-sm text-danger">{error}</p>}<Button disabled={busy}>{mode === "up" ? t(lang, "signup_with_email") : t(lang, "login_with_email")}</Button>{mode === "in" && <Link to="/reset-password" className="text-center text-sm text-muted underline-offset-4 hover:underline">{authCopy[lang].forgot}</Link>}</form>
    <p className="mt-5 text-xs leading-relaxed text-subtle">{authCopy[lang].serverSide}</p>
  </div></main>;
}
