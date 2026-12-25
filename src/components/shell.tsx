import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/local";
import { LANGS, t, type Lang, type MsgKey } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppMode, type AppMode } from "@/lib/peppol/app-mode";
import { SHOW_COMMAND_CENTER } from "@/lib/feature-flags";
import { useModalDialog } from "@/components/use-modal-dialog";

// Primary navigation stays focused on the core product journeys.
// Everything else (home/product, readiness, accountant workspace, admin
// tools, account, workspace mode) lives in the secondary/account menu
// on desktop and in the "More" section of the mobile menu.
const PRIMARY_NAV: { to: string; key: MsgKey }[] = [
  { to: "/converter", key: "nav_convert" },
  { to: "/bulk", key: "nav_bulk" },
  { to: "/validate", key: "nav_validate" },
  { to: "/pricing", key: "nav_pricing" },
];

const SECONDARY_NAV: { to: string; key: MsgKey }[] = [
  { to: "/", key: "nav_home" },
  { to: "/readiness", key: "nav_validate" },
  { to: "/workspace", key: "nav_bulk" },
];

function navLabel(lang: Lang, to: string, key: MsgKey) {
  if (to === "/readiness") return lang === "fr" ? "Préparation" : lang === "nl" ? "Gereedheid" : "Readiness";
  if (to === "/workspace") return lang === "fr" ? "Cabinet" : lang === "nl" ? "Kantoor" : "Workspace";
  return t(lang, key);
}

function moreLabel(lang: Lang) {
  return lang === "fr" ? "Plus" : lang === "nl" ? "Meer" : "More";
}

function accountLabel(lang: Lang) {
  return lang === "fr" ? "Compte" : "Account";
}

// Shell chrome copy (aria labels, mode switch, admin links) that is not
// part of the shared i18n dictionary.
const shellCopy = {
  en: { language: "Language", simple: "Simple", accountant: "Accountant", commandCenter: "Command Center", crm: "CRM", internalCrm: "Internal CRM", skip: "Skip to content", home: "Peppol Suite home", primaryNav: "Primary navigation", toggleTheme: "Toggle theme", menu: "Menu", product: "Product", trust: "Trust", trustNav: "Trust and policies", company: "Company", readiness: "Readiness", useCases: "Use cases", compare: "Compare", about: "About", contact: "Contact", changelog: "Changelog" },
  fr: { language: "Langue", simple: "Simple", accountant: "Comptable", commandCenter: "Centre de commande", crm: "CRM", internalCrm: "CRM interne", skip: "Aller au contenu", home: "Accueil Peppol Suite", primaryNav: "Navigation principale", toggleTheme: "Changer de thème", menu: "Menu", product: "Produit", trust: "Confiance", trustNav: "Confiance et politiques", company: "Entreprise", readiness: "Préparation", useCases: "Cas d’usage", compare: "Comparer", about: "À propos", contact: "Contact", changelog: "Journal des modifications" },
  nl: { language: "Taal", simple: "Eenvoudig", accountant: "Accountant", commandCenter: "Commandocentrum", crm: "CRM", internalCrm: "Interne CRM", skip: "Ga naar inhoud", home: "Peppol Suite-startpagina", primaryNav: "Hoofdnavigatie", toggleTheme: "Thema wisselen", menu: "Menu", product: "Product", trust: "Vertrouwen", trustNav: "Vertrouwen en beleid", company: "Bedrijf", readiness: "Gereedheid", useCases: "Toepassingen", compare: "Vergelijken", about: "Over ons", contact: "Contact", changelog: "Wijzigingen" },
} as const;


// Per-route document titles (header/tab titles were all "Peppol Suite").
const ROUTE_TITLES: Record<string, Record<Lang, string>> = {
  "/": { en: "Peppol Suite — PDF invoice to Peppol BIS 3.0 XML", fr: "Peppol Suite — Facture PDF vers XML Peppol BIS 3.0", nl: "Peppol Suite — Pdf-factuur naar Peppol BIS 3.0-XML" },
  "/converter": { en: "Convert PDF Invoice to Peppol BIS 3.0 UBL XML", fr: "Convertir un PDF en XML Peppol", nl: "Pdf omzetten naar Peppol-XML" },
  "/bulk": { en: "Bulk Convert PDF Invoices to Peppol UBL XML", fr: "Conversion en lot", nl: "Bulkconversie" },
  "/validate": { en: "Validate Peppol BIS 3.0 UBL XML Online", fr: "Valider le XML Peppol", nl: "Peppol-XML valideren" },
  "/pricing": { en: "Pricing — Free, Pro €14.90 and Business €44.90", fr: "Tarifs", nl: "Prijzen" },
  "/login": { en: "Sign in", fr: "Se connecter", nl: "Aanmelden" },
  "/dashboard": { en: "Account dashboard", fr: "Tableau de bord du compte", nl: "Accountdashboard" },
  "/readiness": { en: "Peppol Readiness Check Before Conversion", fr: "Préparation", nl: "Gereedheid" },
  "/workspace": { en: "Workspace", fr: "Cabinet", nl: "Kantoor" },
  "/privacy": { en: "Privacy — How Peppol Suite Handles Documents", fr: "Confidentialité", nl: "Privacy" },
  "/terms": { en: "Terms of Use", fr: "Conditions", nl: "Voorwaarden" },
  "/security": { en: "Security — Account Isolation and Browser-First Conversion", fr: "Sécurité", nl: "Beveiliging" },
  "/about": { en: "About Peppol Suite — Belgian Peppol XML in Your Browser", fr: "À propos de Peppol Suite", nl: "Over Peppol Suite" },
  "/contact": { en: "Contact Peppol Suite — Legal Identity and Support", fr: "Contact", nl: "Contact" },
  "/use-cases": { en: "Use Cases — Who Peppol Suite Is For", fr: "Cas d’usage", nl: "Toepassingen" },
  "/compare": { en: "Peppol Suite vs Access Point vs Accounting Software", fr: "Comparer", nl: "Vergelijken" },
  "/changelog": { en: "Changelog — What Changed in Peppol Suite", fr: "Journal des modifications", nl: "Wijzigingen" },
  "/fr": { en: "Peppol Suite — Convertir une facture PDF en XML Peppol BIS 3.0", fr: "Peppol Suite — Convertir une facture PDF en XML Peppol BIS 3.0", nl: "Peppol Suite — Convertir une facture PDF en XML Peppol BIS 3.0" },
  "/nl": { en: "Peppol Suite — Pdf-factuur omzetten naar Peppol BIS 3.0 XML", fr: "Peppol Suite — Pdf-factuur omzetten naar Peppol BIS 3.0 XML", nl: "Peppol Suite — Pdf-factuur omzetten naar Peppol BIS 3.0 XML" },
  "/reset-password": { en: "Reset password", fr: "Réinitialiser le mot de passe", nl: "Wachtwoord opnieuw instellen" },
};

function secondaryNav(mode: AppMode, user: ReturnType<typeof useAuth.getState>["user"]) {
  // The accountant workspace is only relevant to signed-in users in
  // accountant mode; other secondary destinations are always available.
  if (!user || mode !== "accountant") return SECONDARY_NAV.filter((item) => item.to !== "/workspace");
  return SECONDARY_NAV;
}

function LanguagePicker({ lang, setLang, mobile = false }: { lang: Lang; setLang: (lang: Lang) => void; mobile?: boolean }) {
  return (
    <div className={cn("items-center rounded-full border border-border bg-elevated p-0.5", mobile ? "flex lg:hidden" : "hidden lg:flex")} aria-label={shellCopy[lang].language}>
      {LANGS.map((l) => <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={cn("grid min-h-10 min-w-10 place-items-center rounded-full px-2 text-[11px] font-medium uppercase leading-none", lang === l ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}>{l}</button>)}
    </div>
  );
}

function ModeSwitch({ lang, mode, chooseMode }: { lang: Lang; mode: AppMode; chooseMode: (mode: AppMode) => void }) {
  return (
    <div className="flex items-center rounded-full border border-border bg-elevated p-0.5">
      {(["simple", "accountant"] as const).map((value) => (
        <button key={value} type="button" aria-pressed={mode === value} onClick={() => chooseMode(value)} className={cn("min-h-10 flex-1 rounded-full px-3 text-[11px] font-semibold", mode === value ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}>
          {value === "simple" ? shellCopy[lang].simple : shellCopy[lang].accountant}
        </button>
      ))}
    </div>
  );
}

function ModeChooser({ chooseMode }: { chooseMode: (mode: AppMode) => void }) {
  const lang = usePrefs((s) => s.lang);
  const copy = {
    en: { title: "How would you like to use Peppol Suite?", sub: "Choose your starting experience. You can switch modes anytime.", simpleTitle: "Simple", simple: "Process single or bulk invoices quickly.", accountant: "Accountant / Firm", accountantSub: "Manage multiple clients and their invoice workflow." },
    fr: { title: "Comment souhaitez-vous utiliser Peppol Suite ?", sub: "Choisissez votre expérience de départ. Vous pourrez changer de mode à tout moment.", simpleTitle: "Simple", simple: "Traitez rapidement des factures uniques ou en lot.", accountant: "Comptable / Cabinet", accountantSub: "Gérez plusieurs clients et leur flux de factures." },
    nl: { title: "Hoe wilt u Peppol Suite gebruiken?", sub: "Kies uw start-ervaring. U kunt op elk moment van modus wisselen.", simpleTitle: "Eenvoudig", simple: "Verwerk snel afzonderlijke of bulkfacturen.", accountant: "Accountant / Kantoor", accountantSub: "Beheer meerdere klanten en hun factuurworkflow." },
  }[lang];
  const dialogRef = useModalDialog<HTMLElement>(true, () => chooseMode("simple"), { lockScroll: true });
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-fg/40 p-4">
      <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="mode-title" className="w-full max-w-lg rounded-2xl border border-border bg-elevated p-6 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Peppol Suite</p>
        <h2 id="mode-title" className="mt-2 font-display text-3xl">{copy.title}</h2>
        <p className="mt-2 text-sm text-muted">{copy.sub}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => chooseMode("simple")} className="min-h-11 rounded-2xl border border-border bg-surface p-5 text-left hover:border-accent">
            <p className="font-display text-xl">{copy.simpleTitle}</p><p className="mt-2 text-sm text-muted">{copy.simple}</p>
          </button>
          <button type="button" onClick={() => chooseMode("accountant")} className="min-h-11 rounded-2xl border border-border bg-surface p-5 text-left hover:border-accent">
            <p className="font-display text-xl">{copy.accountant}</p><p className="mt-2 text-sm text-muted">{copy.accountantSub}</p>
          </button>
        </div>
      </section>
    </div>
  );
}

function AuthSlot() {
  const { user, hydrated } = useAuth();
  const lang = usePrefs((s) => s.lang);
  if (!hydrated) return <div className="h-11 w-24 animate-pulse rounded-md bg-accent-soft" />;
  if (!user) return <Button asChild variant="outline"><Link to="/login">{t(lang, "nav_login")}</Link></Button>;
  return (
    <div className="flex items-center gap-3">
      <span className="app-user-identity hidden max-w-32 truncate text-xs text-muted 2xl:inline">{user.name || user.email}</span>
      <button type="button" className="flex min-h-11 shrink-0 items-center gap-1.5 border-l border-border pl-3 text-sm font-medium text-muted hover:text-fg" onClick={() => useAuth.getState().signOut()}>
        <LogOut className="size-4" aria-hidden="true" />{t(lang, "nav_logout")}
      </button>
    </div>
  );
}

// Secondary / account menu (desktop, xl and up). Holds the destinations
// that are not part of the primary Convert/Bulk/Validate/Pricing nav:
// product home, readiness, the accountant workspace, admin tools, the
// account page and the workspace-mode switch.
function MoreMenu({ lang, pathname, mode, chooseMode }: { lang: Lang; pathname: string; mode: AppMode; chooseMode: (mode: AppMode) => void }) {
  const user = useAuth((s) => s.user);
  // Open state is keyed to the path it was opened on, so navigating
  // closes the menu by derivation — no setState-in-effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (next: boolean | ((v: boolean) => boolean)) =>
    setOpenPath((prev) => {
      const value = typeof next === "function" ? next(prev === pathname) : next;
      return value ? pathname : null;
    });
  const items = secondaryNav(mode, user);
  const itemClass = (to: string) => cn("flex min-h-11 items-center rounded-lg px-3 text-sm whitespace-nowrap", pathname === to ? "bg-accent-soft font-medium text-accent" : "text-fg hover:bg-accent-soft");
  return (
    <div
      className="relative"
      onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-border bg-elevated px-3 text-sm font-medium text-fg hover:border-accent"
      >
        {user ? accountLabel(lang) : moreLabel(lang)}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? (
        <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-2xl border border-border bg-elevated p-2 shadow-soft">
          <nav aria-label={moreLabel(lang)} className="flex flex-col">
            {items.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={itemClass(item.to)}>{navLabel(lang, item.to, item.key)}</Link>)}
            {user ? <Link to="/dashboard" onClick={() => setOpen(false)} className={itemClass("/dashboard")}>{accountLabel(lang)}</Link> : null}
            {SHOW_COMMAND_CENTER && user?.role === "admin" ? <Link to="/command-center" onClick={() => setOpen(false)} className={itemClass("/command-center")}>{shellCopy[lang].commandCenter}</Link> : null}
            {user?.role === "admin" ? <Link to="/crm" onClick={() => setOpen(false)} className={itemClass("/crm")}>{shellCopy[lang].crm}</Link> : null}
          </nav>
          {user ? (
            <div className="mt-2 border-t border-border px-1 pb-1 pt-3">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted">{lang === "fr" ? "Mode de travail" : lang === "nl" ? "Werkmodus" : "Workspace mode"}</p>
              <ModeSwitch lang={lang} mode={mode} chooseMode={chooseMode} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const lang = usePrefs((s) => s.lang);
  const theme = usePrefs((s) => s.theme);
  const setLang = usePrefs((s) => s.setLang);
  const setTheme = usePrefs((s) => s.setTheme);
  const hydrate = usePrefs((s) => s.hydrate);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (next: boolean | ((v: boolean) => boolean)) =>
    setOpenPath((prev) => {
      const value = typeof next === "function" ? next(prev === pathname) : next;
      return value ? pathname : null;
    });
  const user = useAuth((s) => s.user);
  const { mode, chosen, chooseMode } = useAppMode();

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const routeTitle = ROUTE_TITLES[normalizedPath]?.[lang];
    document.title = !routeTitle ? "Peppol Suite" : routeTitle.includes("Peppol Suite") ? routeTitle : `${routeTitle} — Peppol Suite`;
    document.documentElement.lang = lang;
    // Keep canonical/og:url on the public page being viewed during SPA
    // navigation (prerendered HTML already carries the right values).
    const publicPaths = ["/", "/converter", "/validate", "/pricing", "/readiness", "/bulk", "/about", "/contact", "/use-cases", "/compare", "/changelog", "/privacy", "/terms", "/security", "/fr", "/nl"];
    if (publicPaths.includes(normalizedPath)) {
      const url = "https://peppol-suite.vercel.app" + (normalizedPath === "/" ? "/" : normalizedPath);
      document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
      document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
    }
  }, [pathname, lang]);

  const secondary = secondaryNav(mode, user);
  const handleMobileSignOut = () => { useAuth.getState().signOut(); setOpen(false); };

  return (
    <div className="app-shell flex min-h-dvh min-w-0 flex-col bg-bg text-fg overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">{shellCopy[lang].skip}</a>
      <header className="app-header sticky top-0 z-40 border-b border-border">
        <div className="app-header-inner mx-auto flex min-h-14 min-w-0 max-w-7xl flex-wrap items-center gap-2 px-3 py-1 sm:gap-3 sm:px-4">
          <Link to="/" aria-label={shellCopy[lang].home} className="brand-logo-wrap shrink-0">
            <img src="/logo.svg?v=3" alt="" aria-hidden="true" className="brand-logo brand-logo-light"/>
            <img src="/logo-dark.svg?v=3" alt="" aria-hidden="true" className="brand-logo brand-logo-dark"/>
          </Link>
          {/* Desktop nav and the hamburger share the xl breakpoint, so
              exactly one of them is visible at any width. */}
          <nav aria-label={shellCopy[lang].primaryNav} className="app-primary-nav hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex">
            {PRIMARY_NAV.map((item) => <Link key={item.to} to={item.to} className={cn("inline-flex min-h-11 items-center rounded-md px-3 text-sm whitespace-nowrap", pathname === item.to ? "bg-accent-soft text-accent" : "text-muted hover:text-fg")}>{navLabel(lang, item.to, item.key)}</Link>)}
          </nav>
          <div className="app-header-actions ml-auto flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">
            <LanguagePicker lang={lang} setLang={setLang} mobile />
            <LanguagePicker lang={lang} setLang={setLang} />
            <button aria-label={shellCopy[lang].toggleTheme} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="grid size-10 shrink-0 place-items-center rounded-md border border-border bg-elevated sm:size-11">
              {theme === "dark" ? <Sun className="size-4"/> : <Moon className="size-4"/>}
            </button>
            <div className="hidden xl:block"><MoreMenu lang={lang} pathname={pathname} mode={mode} chooseMode={chooseMode} /></div>
            <div className="hidden xl:block"><AuthSlot/></div>
            {!user ? <Link to="/login" className="app-header-login inline-flex max-[639px]:hidden xl:hidden min-h-11 shrink-0 items-center whitespace-nowrap rounded-md px-2 text-xs font-medium text-accent hover:bg-accent-soft">{t(lang, "nav_login")}</Link> : null}
            <button className="grid size-10 shrink-0 place-items-center rounded-md border border-border xl:hidden sm:size-11" onClick={() => setOpen((v) => !v)} aria-label={shellCopy[lang].menu} aria-expanded={open}>{open ? <X className="size-4"/> : <Menu className="size-4"/>}</button>
          </div>
        </div>
        {open ? (
          <div className="app-mobile-menu border-t border-border px-4 py-3 xl:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {user ? <div className="rounded-xl border border-border bg-surface p-2"><p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted">{lang === "fr" ? "Mode de travail" : lang === "nl" ? "Werkmodus" : "Workspace mode"}</p><ModeSwitch lang={lang} mode={mode} chooseMode={(next) => { chooseMode(next); setOpen(false); }} /></div> : null}
              {!user ? <Link to="/login" onClick={() => setOpen(false)} className="rounded-md bg-accent-soft flex min-h-11 items-center px-3 text-sm font-semibold text-accent">{t(lang,"nav_login")}</Link> : null}
              {PRIMARY_NAV.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={cn("flex min-h-11 items-center rounded-md px-3 text-sm", pathname === item.to ? "bg-accent-soft text-accent" : "text-fg")}>{navLabel(lang, item.to, item.key)}</Link>)}
              <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-muted">{moreLabel(lang)}</p>
              {secondary.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={cn("flex min-h-11 items-center rounded-md px-3 text-sm", pathname === item.to ? "bg-accent-soft text-accent" : "text-fg")}>{navLabel(lang, item.to, item.key)}</Link>)}
              {user ? <Link to="/dashboard" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-3 text-sm">{accountLabel(lang)}</Link> : null}
              {SHOW_COMMAND_CENTER && user?.role === "admin" ? <Link to="/command-center" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-accent">{shellCopy[lang].commandCenter}</Link> : null}
              {user?.role === "admin" ? <Link to="/crm" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-accent">{shellCopy[lang].internalCrm}</Link> : null}
              {user ? <button type="button" onClick={handleMobileSignOut} className="mt-1 flex min-h-11 w-full items-center gap-2 border-t border-border px-3 text-left text-sm text-muted hover:text-fg"><LogOut className="size-4" aria-hidden="true" />{t(lang, "nav_logout")}</button> : null}
            </div>
          </div>
        ) : null}
      </header>
      {user && !chosen ? <ModeChooser chooseMode={chooseMode} /> : null}
      <div id="main" className="min-w-0 flex-1">{children}</div>
      <footer className="app-footer">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" aria-label={shellCopy[lang].home} className="inline-flex rounded-xl focus-visible:outline-offset-4">
                <img src="/logo.svg?v=3" alt="Peppol Suite" className="footer-logo brand-logo-light" />
                <img src="/logo-dark.svg?v=3" alt="Peppol Suite" className="footer-logo brand-logo-dark" />
              </Link>
              <p className="footer-blurb">{t(lang, "footer_copy")}</p>
            </div>
            <div className="footer-link-groups">
              <div>
                <p className="footer-link-heading">{shellCopy[lang].product}</p>
                <nav className="footer-link-list" aria-label={shellCopy[lang].product}>
                  <Link to="/converter">{t(lang, "nav_convert")}</Link>
                  <Link to="/bulk">{t(lang, "nav_bulk")}</Link>
                  <Link to="/validate">{t(lang, "nav_validate")}</Link>
                  <Link to="/readiness">{shellCopy[lang].readiness}</Link>
                  <Link to="/pricing">{t(lang, "nav_pricing")}</Link>
                  <Link to="/use-cases">{shellCopy[lang].useCases}</Link>
                  <Link to="/compare">{shellCopy[lang].compare}</Link>
                </nav>
              </div>
              <div>
                <p className="footer-link-heading">{shellCopy[lang].trust}</p>
                <nav className="footer-link-list" aria-label={shellCopy[lang].trustNav}>
                  <Link to="/terms">{t(lang, "footer_terms")}</Link>
                  <Link to="/privacy">{t(lang, "footer_privacy")}</Link>
                  <Link to="/security">{t(lang, "footer_security")}</Link>
                </nav>
              </div>
              <div>
                <p className="footer-link-heading">{shellCopy[lang].company}</p>
                <nav className="footer-link-list" aria-label={shellCopy[lang].company}>
                  <Link to="/about">{shellCopy[lang].about}</Link>
                  <Link to="/contact">{shellCopy[lang].contact}</Link>
                  <Link to="/changelog">{shellCopy[lang].changelog}</Link>
                  <a href="/fr" hrefLang="fr-BE">Français</a>
                  <a href="/nl" hrefLang="nl-BE">Nederlands</a>
                </nav>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Peppol Suite</span>
            <span>{lang === "fr" ? "Conçu pour des flux de facturation européens" : lang === "nl" ? "Gemaakt voor Europese factuurprocessen" : "Built for European invoice workflows"}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
