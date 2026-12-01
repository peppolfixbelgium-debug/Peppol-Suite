import { Link, useRouterState } from "@tanstack/react-router";
import { LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/local";
import { LANGS, t, type MsgKey } from "@/lib/peppol/i18n";
import { usePrefs } from "@/lib/peppol/prefs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppMode, type AppMode } from "@/lib/peppol/app-mode";
import { isPreviewDemoActive } from "@/lib/preview-demo";

const NAV: { to: string; key: MsgKey }[] = [
  { to: "/", key: "nav_home" },
  { to: "/converter", key: "nav_convert" },
  { to: "/validate", key: "nav_validate" },
  { to: "/readiness", key: "nav_validate" },
  { to: "/bulk", key: "nav_bulk" },
  { to: "/workspace", key: "nav_bulk" },
  { to: "/pricing", key: "nav_pricing" },
];

function navLabel(lang: (typeof LANGS)[number], to: string, key: MsgKey) {
  if (to === "/readiness") return lang === "fr" ? "Préparation" : lang === "nl" ? "Gereedheid" : "Readiness";
  if (to === "/workspace") return lang === "fr" ? "Cabinet" : lang === "nl" ? "Kantoor" : "Workspace";
  return t(lang, key);
}

function visibleNav(mode: AppMode, user: ReturnType<typeof useAuth.getState>["user"]) {
  if (!user) return NAV.filter((item) => item.to !== "/workspace");
  if (mode === "accountant") return NAV;
  return NAV.filter((item) => item.to !== "/workspace");
}

function LanguagePicker({ lang, setLang, mobile = false }: { lang: (typeof LANGS)[number]; setLang: (lang: (typeof LANGS)[number]) => void; mobile?: boolean }) {
  return (
    <div className={cn("items-center rounded-full border border-border bg-elevated p-0.5", mobile ? "flex lg:hidden" : "hidden lg:flex")} aria-label="Language">
      {LANGS.map((l) => <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={cn("rounded-full px-2 py-1 text-[11px] font-medium uppercase leading-none", lang === l ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}>{l}</button>)}
    </div>
  );
}

function ModeSwitch({ mode, chooseMode }: { mode: AppMode; chooseMode: (mode: AppMode) => void }) {
  return (
    <div className="flex items-center rounded-full border border-border bg-elevated p-0.5">
      {(["simple", "accountant"] as const).map((value) => (
        <button key={value} type="button" aria-pressed={mode === value} onClick={() => chooseMode(value)} className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", mode === value ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}>
          {value === "simple" ? "Simple" : "Accountant"}
        </button>
      ))}
    </div>
  );
}

function ModeChooser({ chooseMode }: { chooseMode: (mode: AppMode) => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-fg/40 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="mode-title" className="w-full max-w-lg rounded-2xl border border-border bg-elevated p-6 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Peppol Suite</p>
        <h2 id="mode-title" className="mt-2 font-display text-3xl">How would you like to use Peppol Suite?</h2>
        <p className="mt-2 text-sm text-muted">Choose your starting experience. You can switch modes anytime.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => chooseMode("simple")} className="rounded-2xl border border-border bg-surface p-5 text-left hover:border-accent">
            <p className="font-display text-xl">Simple</p><p className="mt-2 text-sm text-muted">Process single or bulk invoices quickly.</p>
          </button>
          <button type="button" onClick={() => chooseMode("accountant")} className="rounded-2xl border border-border bg-surface p-5 text-left hover:border-accent">
            <p className="font-display text-xl">Accountant / Firm</p><p className="mt-2 text-sm text-muted">Manage multiple clients and their invoice workflow.</p>
          </button>
        </div>
      </section>
    </div>
  );
}

function AuthSlot() {
  const { user, hydrated } = useAuth();
  const lang = usePrefs((s) => s.lang);
  if (!hydrated) return <div className="h-9 w-24 animate-pulse rounded-md bg-accent-soft" />;
  if (!user) return <Button asChild variant="outline" size="sm"><Link to="/login">{t(lang, "nav_login")}</Link></Button>;
  return (
    <div className="flex items-center gap-3">
      <Link to="/dashboard" className="app-account-link inline-flex items-center rounded-full border border-border bg-elevated px-3 py-2 text-xs font-semibold text-fg hover:border-accent">{lang === "fr" ? "Compte" : lang === "nl" ? "Account" : "Account"}</Link>
      {user.role === "admin" ? <></> : null}
      <span className="app-user-identity hidden max-w-32 truncate text-xs text-muted 2xl:inline">{user.name || user.email}</span>
      <button type="button" className="flex shrink-0 items-center gap-1.5 border-l border-border pl-3 text-sm font-medium text-muted hover:text-fg" onClick={() => useAuth.getState().signOut()}>
        <LogOut className="size-4" aria-hidden="true" />{t(lang, "nav_logout")}
      </button>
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
  const [open, setOpen] = useState(false);
  const user = useAuth((s) => s.user);
  const demoActive = isPreviewDemoActive();
  const { mode, chosen, chooseMode } = useAppMode();

  useEffect(() => { hydrate(); }, [hydrate]);

  const links = visibleNav(mode, user);
  const handleMobileSignOut = () => { useAuth.getState().signOut(); setOpen(false); };

  return (
    <div className="app-shell flex min-h-dvh min-w-0 flex-col bg-bg text-fg overflow-x-hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">Skip to content</a>
      <header className="app-header sticky top-0 z-40 border-b border-border backdrop-blur">
        <div className="app-header-inner mx-auto flex min-h-16 min-w-0 max-w-7xl flex-wrap items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
          <Link to="/" aria-label="Peppol Suite home" className="brand-logo-wrap shrink-0">
            <img src="/logo.svg" alt="" aria-hidden="true" className="brand-logo brand-logo-light"/>
            <img src="/logo-dark.svg" alt="" aria-hidden="true" className="brand-logo brand-logo-dark"/>
          </Link>
          <nav aria-label="Primary navigation" className="app-primary-nav hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
            {links.map((item) => <Link key={item.to} to={item.to} className={cn("rounded-md px-3 py-2 text-sm whitespace-nowrap", pathname === item.to ? "bg-accent-soft text-accent" : "text-muted hover:text-fg")}>{navLabel(lang, item.to, item.key)}</Link>)}
            {user?.role === "admin" ? <span className="app-nav-divider" aria-hidden="true" /> : null}
            {user?.role === "admin" ? <Link to="/command-center" className={cn("rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap", pathname === "/command-center" ? "bg-accent-soft text-accent" : "text-muted hover:text-fg")}>Command Center</Link> : null}
            {user?.role === "admin" ? <Link to="/crm" className={cn("rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap", pathname === "/crm" ? "bg-accent-soft text-accent" : "text-muted hover:text-fg")}>CRM</Link> : null}
          </nav>
          <div className="app-header-actions ml-auto flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">
            <LanguagePicker lang={lang} setLang={setLang} mobile />
            <LanguagePicker lang={lang} setLang={setLang} />
            <button aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="grid size-10 shrink-0 place-items-center rounded-md border border-border bg-elevated sm:size-11">
              {theme === "dark" ? <Sun className="size-4"/> : <Moon className="size-4"/>}
            </button>
            {user ? <div className="hidden xl:flex"><ModeSwitch mode={mode} chooseMode={chooseMode} /></div> : null}
            <div className="hidden xl:block"><AuthSlot/></div>
            {!user ? <Link to="/login" className="inline-flex max-[380px]:hidden xl:hidden items-center rounded-md px-2 py-2 text-xs font-medium text-accent hover:bg-accent-soft">{t(lang, "nav_login")}</Link> : null}
            <button className="grid size-10 shrink-0 place-items-center rounded-md border border-border xl:hidden sm:size-11" onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open}>{open ? <X className="size-4"/> : <Menu className="size-4"/>}</button>
          </div>
        </div>
        {open ? (
          <div className="border-t border-border px-4 py-3 xl:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {user ? <div className="rounded-xl border border-border bg-surface p-2"><p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted">Workspace mode</p><ModeSwitch mode={mode} chooseMode={(next) => { chooseMode(next); setOpen(false); }} /></div> : null}
              {!user ? <Link to="/login" onClick={() => setOpen(false)} className="rounded-md bg-accent-soft px-3 py-3 text-sm font-semibold text-accent">{t(lang, "nav_login")}</Link> : null}
              {links.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={cn("rounded-md px-3 py-3 text-sm", pathname === item.to ? "bg-accent-soft text-accent" : "text-fg")}>{navLabel(lang, item.to, item.key)}</Link>)}
              {user ? <Link to="/dashboard" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm">Account</Link> : null}
              {user?.role === "admin" ? <Link to="/command-center" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-medium text-accent">Command Center</Link> : null}
              {user?.role === "admin" ? <Link to="/crm" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm font-medium text-accent">Internal CRM</Link> : null}
              {user ? <button type="button" onClick={handleMobileSignOut} className="mt-1 flex w-full items-center gap-2 border-t border-border px-3 py-3 text-left text-sm text-muted hover:text-fg"><LogOut className="size-4" aria-hidden="true" />{t(lang, "nav_logout")}</button> : null}
            </div>
          </div>
        ) : null}
      </header>
      {demoActive ? <div role="status" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b border-accent/20 bg-accent/5 px-4 py-2 text-center text-xs text-muted"><span className="rounded-full border border-accent/25 bg-accent-soft px-2 py-0.5 font-bold uppercase tracking-[0.12em] text-accent">Preview demo</span><span>{lang === "fr" ? "Données fictives · stockage local au navigateur · aucune écriture serveur" : lang === "nl" ? "Voorbeeldgegevens · lokaal in de browser · geen serverwijzigingen" : "Sample data · stored in this browser · no server-side writes"}</span></div> : null}
      {user && !chosen ? <ModeChooser chooseMode={chooseMode} /> : null}
      <div id="main" className="min-w-0 flex-1">{children}</div>
      <footer className="app-footer">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" aria-label="Peppol Suite home" className="inline-flex rounded-xl focus-visible:outline-offset-4">
                <img src="/logo.svg" alt="Peppol Suite" className="footer-logo brand-logo-light" />
                <img src="/logo-dark.svg" alt="Peppol Suite" className="footer-logo brand-logo-dark" />
              </Link>
              <p className="footer-blurb">{t(lang, "footer_copy")}</p>
            </div>
            <div className="footer-link-groups">
              <div>
                <p className="footer-link-heading">{lang === "fr" ? "Produit" : lang === "nl" ? "Product" : "Product"}</p>
                <nav className="footer-link-list" aria-label="Product">
                  <Link to="/converter">{t(lang, "nav_convert")}</Link>
                  <Link to="/bulk">{t(lang, "nav_bulk")}</Link>
                  <Link to="/pricing">{t(lang, "nav_pricing")}</Link>
                </nav>
              </div>
              <div>
                <p className="footer-link-heading">{lang === "fr" ? "Confiance" : lang === "nl" ? "Vertrouwen" : "Trust"}</p>
                <nav className="footer-link-list" aria-label="Trust and policies">
                  <Link to="/terms">{t(lang, "footer_terms")}</Link>
                  <Link to="/privacy">{t(lang, "footer_privacy")}</Link>
                  <Link to="/security">{t(lang, "footer_security")}</Link>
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
