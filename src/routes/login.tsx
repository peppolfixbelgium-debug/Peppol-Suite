import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthRequestError, useAuth } from "@/lib/auth/local";
import { AuthStory } from "@/components/auth-story";
import { t } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { PRICING } from "@/lib/peppol/pricing";

export const Route = createFileRoute("/login")({ component: Login });

type Lang = "en" | "fr" | "nl";

function Login() {
  const lang = usePrefs((s) => s.lang);
  const { signIn, signUp, resendVerification, requestOtp, verifyOtp } = useAuth();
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
  const [unverified, setUnverified] = useState(false);
  const [resent, setResent] = useState(false);
  const [providers, setProviders] = useState<{ google: boolean; microsoft: boolean; emailOtp?: boolean } | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpStage, setOtpStage] = useState<"email" | "code">("email");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpStatus, setOtpStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [otpCooldown, setOtpCooldown] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  useEffect(() => { if (otpCooldown <= 0) return; const id = window.setTimeout(() => setOtpCooldown((v) => Math.max(0, v - 1)), 1000); return () => window.clearTimeout(id); }, [otpCooldown]);
  const callbackError = new URLSearchParams(window.location.search).get("error");
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/providers", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (!cancelled && data) setProviders({ google: data.google !== false, microsoft: data.microsoft !== false, emailOtp: data.emailOtp === true }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  const returnTo = (() => { const value = new URLSearchParams(window.location.search).get("returnTo"); return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard"; })();

  const authCopy: Record<Lang, { google: string; microsoft: string; or: string; forgot: string; accountCreated: string; authFailed: string; serverSide: string; modePrompt: string; invalidCredentials: string; accountExists: string; validEmail: string; passwordLength: string; tooMany: string; unavailable: string; emailNotVerified: string; resendVerification: string; verificationResent: string; accountCreatedNoEmail: string; providerUnavailable: string; callbackErrors: Record<string, string> }> = {
    en: { google: "Continue with Google", microsoft: "Continue with Microsoft", or: "or", forgot: "Forgot password?", accountCreated: "Account created. Check your email to verify your address, then sign in.", authFailed: "Authentication failed", serverSide: "Authentication is handled server-side. Sessions use HttpOnly cookies; passwords are never stored in the browser.", modePrompt: "Already have an account? Sign in", invalidCredentials: "Invalid email or password.", accountExists: "An account with this email already exists.", validEmail: "Enter a valid email address.", passwordLength: "Password must be between 12 and 1024 characters.", tooMany: "Too many requests. Try again later.", unavailable: "Authentication service unavailable. Try again later.", emailNotVerified: "Your email is not verified yet. Open the verification link we sent, or resend it below.", resendVerification: "Resend verification email", verificationResent: "If this account still needs verification, a new link is on its way. Check your inbox and spam folder.", accountCreatedNoEmail: "Account created, but the verification email could not be sent right now. Try resending it below in a few minutes, or continue with Google using the same email.", providerUnavailable: "Not available yet", callbackErrors: { oauth: "Social sign-in did not complete. Please try again, or sign in with email and password.", oauth_profile: "Your provider did not share a verified email address. Sign in with email and password instead.", oauth_link: "That provider could not be linked to your account. Sign in first, then link it from your dashboard.", oauth_email: "Your provider did not share an email address. Sign in with email and password instead.", account_exists: "An account with this email already exists. Sign in with your email and password, or use Forgot password.", disabled: "This account is disabled. Contact support if you think this is a mistake.", provider_unavailable: "That sign-in option is not available yet. Please use another option below.", oauth_already_linked: "That provider is already linked to a different account." } },
    fr: { google: "Continuer avec Google", microsoft: "Continuer avec Microsoft", or: "ou", forgot: "Mot de passe oublié ?", accountCreated: "Compte créé. Vérifiez votre e-mail pour confirmer votre adresse, puis connectez-vous.", authFailed: "Échec de l’authentification", serverSide: "L’authentification est gérée côté serveur. Les sessions utilisent des cookies HttpOnly ; les mots de passe ne sont jamais stockés dans le navigateur.", modePrompt: "Vous avez déjà un compte ? Se connecter", invalidCredentials: "E-mail ou mot de passe invalide.", accountExists: "Un compte avec cet e-mail existe déjà.", validEmail: "Saisissez une adresse e-mail valide.", passwordLength: "Le mot de passe doit contenir entre 12 et 1024 caractères.", tooMany: "Trop de demandes. Réessayez plus tard.", unavailable: "Service d’authentification indisponible. Réessayez plus tard.", emailNotVerified: "Votre e-mail n’est pas encore vérifié. Ouvrez le lien de vérification envoyé, ou renvoyez-le ci-dessous.", resendVerification: "Renvoyer l’e-mail de vérification", verificationResent: "Si ce compte doit encore être vérifié, un nouveau lien est en route. Vérifiez votre boîte de réception et vos spams.", accountCreatedNoEmail: "Compte créé, mais l’e-mail de vérification n’a pas pu être envoyé. Réessayez de le renvoyer ci-dessous dans quelques minutes, ou continuez avec Google avec le même e-mail.", providerUnavailable: "Pas encore disponible", callbackErrors: { oauth: "La connexion sociale n’a pas abouti. Réessayez, ou connectez-vous avec e-mail et mot de passe.", oauth_profile: "Votre fournisseur n’a pas partagé d’adresse e-mail vérifiée. Connectez-vous avec e-mail et mot de passe.", oauth_link: "Ce fournisseur n’a pas pu être lié à votre compte. Connectez-vous d’abord, puis liez-le depuis votre tableau de bord.", oauth_email: "Votre fournisseur n’a pas partagé d’adresse e-mail. Connectez-vous avec e-mail et mot de passe.", account_exists: "Un compte avec cet e-mail existe déjà. Connectez-vous avec votre e-mail et mot de passe, ou utilisez Mot de passe oublié.", disabled: "Ce compte est désactivé. Contactez le support si vous pensez qu’il s’agit d’une erreur.", provider_unavailable: "Cette option de connexion n’est pas encore disponible. Utilisez une autre option ci-dessous.", oauth_already_linked: "Ce fournisseur est déjà lié à un autre compte." } },
    nl: { google: "Doorgaan met Google", microsoft: "Doorgaan met Microsoft", or: "of", forgot: "Wachtwoord vergeten?", accountCreated: "Account aangemaakt. Controleer je e-mail om je adres te verifiëren en meld je daarna aan.", authFailed: "Authenticatie mislukt", serverSide: "Authenticatie wordt server-side verwerkt. Sessies gebruiken HttpOnly-cookies; wachtwoorden worden nooit in de browser opgeslagen.", modePrompt: "Heb je al een account? Aanmelden", invalidCredentials: "Ongeldig e-mailadres of wachtwoord.", accountExists: "Er bestaat al een account met dit e-mailadres.", validEmail: "Voer een geldig e-mailadres in.", passwordLength: "Wachtwoord moet tussen 12 en 1024 tekens lang zijn.", tooMany: "Te veel aanvragen. Probeer het later opnieuw.", unavailable: "Authenticatieservice niet beschikbaar. Probeer het later opnieuw.", emailNotVerified: "Uw e-mail is nog niet geverifieerd. Open de verificatielink die we stuurden, of stuur hem hieronder opnieuw.", resendVerification: "Verificatie-e-mail opnieuw sturen", verificationResent: "Als dit account nog verificatie nodig heeft, is een nieuwe link onderweg. Controleer uw inbox en spammap.", accountCreatedNoEmail: "Account aangemaakt, maar de verificatie-e-mail kon nu niet worden verzonden. Probeer hem hieronder over enkele minuten opnieuw te sturen, of ga verder met Google met hetzelfde e-mailadres.", providerUnavailable: "Nog niet beschikbaar", callbackErrors: { oauth: "Sociaal aanmelden is niet voltooid. Probeer het opnieuw, of meld u aan met e-mail en wachtwoord.", oauth_profile: "Uw provider deelde geen geverifieerd e-mailadres. Meld u aan met e-mail en wachtwoord.", oauth_link: "Die provider kon niet aan uw account worden gekoppeld. Meld u eerst aan en koppel hem daarna vanuit uw dashboard.", oauth_email: "Uw provider deelde geen e-mailadres. Meld u aan met e-mail en wachtwoord.", account_exists: "Er bestaat al een account met dit e-mailadres. Meld u aan met uw e-mail en wachtwoord, of gebruik Wachtwoord vergeten.", disabled: "Dit account is uitgeschakeld. Neem contact op met support als u denkt dat dit een vergissing is.", provider_unavailable: "Die aanmeldoptie is nog niet beschikbaar. Gebruik een andere optie hieronder.", oauth_already_linked: "Die provider is al gekoppeld aan een ander account." } },
  };

  const planCopy = {
    en: { choosing: (name: string, price: string, period: string) => `You're choosing ${name} — €${price} / ${period}`, body: "Create your account or sign in to continue. Billing isn't open yet, so no payment is taken today and no subscription starts; we'll confirm the plan with you before any charge.", year: "year", month: "month", back: "Compare plans again" },
    fr: { choosing: (name: string, price: string, period: string) => `Vous choisissez ${name} — ${price} € / ${period}`, body: "Créez votre compte ou connectez-vous pour continuer. La facturation n'est pas encore ouverte : aucun paiement aujourd'hui et aucun abonnement ne démarre ; nous confirmerons l'offre avec vous avant tout prélèvement.", year: "an", month: "mois", back: "Comparer à nouveau les offres" },
    nl: { choosing: (name: string, price: string, period: string) => `U kiest ${name} — €${price} / ${period}`, body: "Maak uw account aan of meld u aan om door te gaan. Facturatie is nog niet open, dus vandaag wordt er niets betaald en start er geen abonnement; we bevestigen het plan met u vóór enige betaling.", year: "jaar", month: "maand", back: "Plannen opnieuw vergelijken" },
  } as const;
  const planPrice = chosenTier ? (intervalParam === "year" ? chosenTier.annualPrice : chosenTier.price) : 0;
  const planPriceText = planPrice.toLocaleString({ en: "en-GB", fr: "fr-BE", nl: "nl-BE" }[lang], { minimumFractionDigits: Number.isInteger(planPrice) ? 0 : 2, maximumFractionDigits: 2 });


  const otpCopy: Record<Lang, Record<string, string>> = {
    en: { open: "Sign in with an email code", title: "Email code sign-in", sub: "We email you a 6-digit code. No password needed; it also verifies your email.", send: "Email me a code", sent: "Code sent. Check your inbox — it expires in 10 minutes.", enter: "Enter the 6-digit code", verify: "Verify and sign in", verifying: "Verifying…", success: "Verified. Taking you to your dashboard…", invalid: "That code is invalid or expired. Check and try again.", notConfigured: "Email code sign-in is not available yet. Use Google or your password.", sendFailed: "We could not send the code. Try again later.", cooldown: "Wait before requesting another code.", resend: "Resend code", back: "Use password instead", digit: "Digit" },
    fr: { open: "Se connecter avec un code e-mail", title: "Connexion par code e-mail", sub: "Nous vous envoyons un code à 6 chiffres. Sans mot de passe ; il vérifie aussi votre e-mail.", send: "Recevoir un code", sent: "Code envoyé. Vérifiez votre boîte — il expire dans 10 minutes.", enter: "Saisissez le code à 6 chiffres", verify: "Vérifier et se connecter", verifying: "Vérification…", success: "Vérifié. Redirection vers votre tableau de bord…", invalid: "Ce code est invalide ou expiré. Vérifiez et réessayez.", notConfigured: "La connexion par code e-mail n'est pas encore disponible. Utilisez Google ou votre mot de passe.", sendFailed: "Impossible d'envoyer le code. Réessayez plus tard.", cooldown: "Attendez avant de demander un autre code.", resend: "Renvoyer le code", back: "Utiliser le mot de passe", digit: "Chiffre" },
    nl: { open: "Aanmelden met een e-mailcode", title: "Aanmelden met e-mailcode", sub: "We mailen u een code van 6 cijfers. Geen wachtwoord nodig; hij verifieert ook uw e-mail.", send: "Mail mij een code", sent: "Code verzonden. Controleer uw inbox — hij vervalt over 10 minuten.", enter: "Voer de code van 6 cijfers in", verify: "Verifiëren en aanmelden", verifying: "Verifiëren…", success: "Geverifieerd. Naar uw dashboard…", invalid: "Die code is ongeldig of verlopen. Controleer en probeer opnieuw.", notConfigured: "Aanmelden met e-mailcode is nog niet beschikbaar. Gebruik Google of uw wachtwoord.", sendFailed: "We konden de code niet verzenden. Probeer het later opnieuw.", cooldown: "Wacht voordat u een nieuwe code aanvraagt.", resend: "Code opnieuw verzenden", back: "Wachtwoord gebruiken", digit: "Cijfer" },
  };
  const oc = otpCopy[lang];
  function otpErrorMessage(e: unknown): string {
    if (e instanceof AuthRequestError && e.code === "email_not_configured") return oc.notConfigured;
    if (e instanceof AuthRequestError && e.code === "email_send_failed") return oc.sendFailed;
    if (e instanceof AuthRequestError && e.code === "resend_cooldown") return oc.cooldown;
    if (e instanceof AuthRequestError && e.code === "otp_invalid") return oc.invalid;
    if (e instanceof Error && e.message.startsWith("Too many requests")) return authCopy[lang].tooMany;
    return authCopy[lang].unavailable;
  }
  async function handleOtpRequest() {
    setBusy(true); setError(null); setOtpStatus("idle");
    try { await requestOtp(email); setOtpStage("code"); setOtpDigits(["", "", "", "", "", ""]); setOtpCooldown(60); setError(oc.sent); window.setTimeout(() => otpRefs.current[0]?.focus(), 50); }
    catch (e) { setError(otpErrorMessage(e)); }
    finally { setBusy(false); }
  }
  async function handleOtpVerify(codeValue: string) {
    if (!/^\d{6}$/.test(codeValue) || otpStatus === "verifying" || otpStatus === "success") return;
    setOtpStatus("verifying"); setError(null);
    try { await verifyOtp(email, codeValue); setOtpStatus("success"); setError(oc.success); window.setTimeout(() => window.location.assign(returnTo), 650); }
    catch (e) { setOtpStatus("error"); setError(otpErrorMessage(e)); }
  }
  function setOtpDigit(index: number, raw: string) {
    const digitsOnly = raw.replace(/\D/g, "");
    if (digitsOnly.length > 1) { // paste / autofill
      const next = ["", "", "", "", "", ""];
      digitsOnly.slice(0, 6).split("").forEach((d, i) => { next[i] = d; });
      setOtpDigits(next); setOtpStatus("idle");
      otpRefs.current[Math.min(5, digitsOnly.length)]?.focus();
      if (digitsOnly.length >= 6) void handleOtpVerify(next.join(""));
      return;
    }
    const next = [...otpDigits]; next[index] = digitsOnly; setOtpDigits(next); setOtpStatus("idle");
    if (digitsOnly && index < 5) otpRefs.current[index + 1]?.focus();
    if (next.every(Boolean)) void handleOtpVerify(next.join(""));
  }

  const displayError = error ?? (callbackError ? (authCopy[lang].callbackErrors[callbackError] ?? authCopy[lang].callbackErrors.oauth) : null);

  async function handleResend() {
    setBusy(true);
    try { await resendVerification(email); setResent(true); setError(authCopy[lang].verificationResent); }
    catch { setError(authCopy[lang].unavailable); }
    finally { setBusy(false); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      if (mode === "up") { const result = await signUp(name, email, password); setMode("in"); setUnverified(!result.emailSent); setError(result.emailSent ? authCopy[lang].accountCreated : authCopy[lang].accountCreatedNoEmail); return; }
      await signIn(email, password); window.location.assign(returnTo);
    } catch (e) {
      // Server errors are English; map the known ones, never show raw text.
      const server = e instanceof Error ? e.message : "";
      const copy = authCopy[lang];
      if (e instanceof AuthRequestError && e.code === "email_not_verified") { setUnverified(true); setError(copy.emailNotVerified); return; }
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
    <div className="auth-provider-actions"><Button type="button" variant="outline" disabled={providers !== null && !providers.google} onClick={() => { window.location.href = "/api/auth/oauth/google/start" }}><span className="auth-google-mark" aria-hidden="true">G</span><span>{authCopy[lang].google}{providers !== null && !providers.google ? ` — ${authCopy[lang].providerUnavailable}` : ""}</span></Button><Button type="button" variant="outline" disabled={providers !== null && !providers.microsoft} onClick={() => { window.location.href = "/api/auth/oauth/microsoft/start" }}><span className="auth-microsoft-mark" aria-hidden="true"><i /><i /><i /><i /></span><span>{authCopy[lang].microsoft}{providers !== null && !providers.microsoft ? ` — ${authCopy[lang].providerUnavailable}` : ""}</span></Button></div>
    <div className="auth-divider"><span>{authCopy[lang].or}</span></div>
    {!otpOpen ? <button type="button" className="auth-otp-open" onClick={() => { setOtpOpen(true); setError(null); }}>{oc.open}</button> : (
    <div className="auth-otp" data-status={otpStatus}>
      <h2 className="auth-otp-title">{oc.title}</h2><p className="auth-otp-sub">{oc.sub}</p>
      <label className="grid gap-1 text-sm">{t(lang, "login_email")}<Input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      {otpStage === "email" ? <Button type="button" disabled={busy || !email} onClick={handleOtpRequest}>{oc.send}</Button> : (<>
        <fieldset className="auth-otp-boxes" aria-label={oc.enter}><legend>{oc.enter}</legend>
          {otpDigits.map((digit, i) => <input key={i} ref={(el) => { otpRefs.current[i] = el; }} className="auth-otp-box" value={digit} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`${oc.digit} ${i + 1}`} maxLength={6} disabled={otpStatus === "verifying" || otpStatus === "success"}
            onChange={(e) => setOtpDigit(i, e.target.value)}
            onPaste={(e) => { e.preventDefault(); setOtpDigit(0, e.clipboardData.getData("text")); }}
            onKeyDown={(e) => { if (e.key === "Backspace" && !otpDigits[i] && i > 0) otpRefs.current[i - 1]?.focus(); }} />)}
        </fieldset>
        {otpStatus === "success" ? <p className="auth-otp-seal" role="status" aria-label={oc.success}><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg></p> : null}
        <Button type="button" disabled={otpStatus === "verifying" || otpStatus === "success" || otpDigits.join("").length !== 6} onClick={() => void handleOtpVerify(otpDigits.join(""))}>{otpStatus === "verifying" ? oc.verifying : oc.verify}</Button>
        <button type="button" className="auth-otp-resend" disabled={busy || otpCooldown > 0} onClick={handleOtpRequest}>{oc.resend}{otpCooldown > 0 ? ` (${otpCooldown}s)` : ""}</button>
      </>)}
      {displayError ? <p className={otpStatus === "success" || error === oc.sent ? "auth-feedback auth-feedback-success" : "auth-feedback"} role="alert" aria-live="polite">{displayError}</p> : null}
      <button type="button" className="auth-otp-back" onClick={() => { setOtpOpen(false); setError(null); setOtpStatus("idle"); }}>{oc.back}</button>
    </div>)}
    {!otpOpen ? <form className="auth-form" onSubmit={submit} aria-busy={busy}>{mode === "up" && <label className="grid gap-1 text-sm">{t(lang, "login_name")}<Input autoComplete="name" value={name} onChange={e => setName(e.target.value)} required /></label>}<label className="grid gap-1 text-sm">{t(lang, "login_email")}<Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} aria-describedby={displayError && mode === "in" ? "auth-feedback" : undefined} /></label><label className="grid gap-1 text-sm">{t(lang, "login_password")}<span className="relative block"><Input id="auth-password" type={showPassword ? "text" : "password"} className="pr-20" autoComplete={mode === "up" ? "new-password" : "current-password"} required minLength={12} value={password} onChange={e => setPassword(e.target.value)} aria-describedby={displayError && mode === "in" ? "auth-feedback" : undefined} /><button type="button" className="absolute right-1 top-1/2 min-h-9 -translate-y-1/2 rounded-md px-2 text-xs font-medium text-accent" aria-pressed={showPassword} onClick={() => setShowPassword(v=>!v)}>{lang === "fr" ? (showPassword ? "Masquer" : "Afficher") : lang === "nl" ? (showPassword ? "Verbergen" : "Tonen") : (showPassword ? "Hide" : "Show")}</button></span></label>{displayError && <p id="auth-feedback" className={displayError === authCopy[lang].accountCreated ? "auth-feedback auth-feedback-success" : "auth-feedback"} role={displayError === authCopy[lang].accountCreated ? "status" : "alert"} aria-live="polite">{displayError}</p>}<Button disabled={busy}>{mode === "up" ? t(lang, "signup_with_email") : t(lang, "login_with_email")}</Button>{mode === "in" && <Link to="/reset-password" className="flex min-h-11 items-center justify-center rounded-md border border-border text-sm font-medium text-accent underline-offset-4 hover:underline">{authCopy[lang].forgot}</Link>}</form> : null}
    {unverified && !resent ? <button type="button" className="auth-resend-verification" disabled={busy || !email} onClick={handleResend}>{authCopy[lang].resendVerification}</button> : null}
    <p className="auth-security-note">{authCopy[lang].serverSide}</p>
    </section></div></main>;
}
