import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Zap, Menu, X } from "lucide-react";
import { FiksFlowI18nProvider, useFiksFlowT } from "@/i18n/fixflow";
import LanguageSwitcher from "./LanguageSwitcher";

export default function FiksFlowLayout() {
  return (
    <FiksFlowI18nProvider>
      <FiksFlowLayoutInner />
    </FiksFlowI18nProvider>
  );
}

function FiksFlowLayoutInner() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); setMenuOpen(false); }, [pathname]);
  const { t } = useFiksFlowT();

  const nav = [
    { to: "/", label: t("nav.home"), end: true },
    { to: "/features", label: t("nav.features") },
    { to: "/how-it-works", label: t("nav.how") },
    { to: "/pricing", label: t("nav.pricing") },
    { to: "/contact", label: t("nav.contact") },
  ];

  return (
    <div className="fixflow min-h-screen antialiased relative overflow-x-hidden">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[hsl(var(--ff-bg)/0.7)] border-b border-[hsl(var(--ff-border)/0.6)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[hsl(var(--ff-lime))] to-[hsl(75_90%_45%)] text-[hsl(222_80%_8%)] shadow-[0_0_20px_hsl(var(--ff-lime)/0.5)]">
              <Zap className="h-4 w-4" strokeWidth={2.5} fill="currentColor" />
            </span>
            <span className="text-lg tracking-tight">FiksFlow</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `transition-colors ${isActive ? "text-[hsl(var(--ff-fg))]" : "text-[hsl(var(--ff-muted))] hover:text-[hsl(var(--ff-fg))]"}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              to="/checkout"
              className="ff-glow-btn hidden sm:inline-flex items-center rounded-full text-sm px-5 py-2"
            >
              {t("cta.test")}
            </Link>
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[hsl(var(--ff-border)/0.6)] text-[hsl(var(--ff-fg))]"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="md:hidden border-t border-[hsl(var(--ff-border)/0.6)] bg-[hsl(var(--ff-bg)/0.95)] backdrop-blur-xl">
            <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col gap-1">
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `px-3 py-3 rounded-lg text-base transition-colors ${
                      isActive
                        ? "text-[hsl(var(--ff-fg))] bg-[hsl(var(--ff-surface))]"
                        : "text-[hsl(var(--ff-muted))] hover:text-[hsl(var(--ff-fg))] hover:bg-[hsl(var(--ff-surface)/0.5)]"
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <Link
                to="/checkout"
                className="ff-glow-btn mt-2 inline-flex items-center justify-center rounded-full text-sm px-5 py-2.5 sm:hidden"
              >
                {t("cta.test")}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="relative z-10"><Outlet /></main>

      <footer className="border-t border-[hsl(var(--ff-border)/0.6)] mt-32 relative z-10">
        <div className="max-w-6xl mx-auto px-6 py-16 grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 font-semibold">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[hsl(var(--ff-lime))] to-[hsl(75_90%_45%)] text-[hsl(222_80%_8%)]">
                <Zap className="h-3.5 w-3.5" fill="currentColor" />
              </span>
              FiksFlow
            </div>
            <p className="mt-4 text-sm ff-text-muted max-w-sm">{t("footer.tagline")}</p>
          </div>
          <div>
            <div className="text-sm font-medium mb-4">{t("footer.product")}</div>
            <ul className="space-y-2 text-sm ff-text-muted">
              <li><Link to="/features" className="hover:text-[hsl(var(--ff-fg))]">{t("nav.features")}</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[hsl(var(--ff-fg))]">{t("nav.how")}</Link></li>
              <li><Link to="/pricing" className="hover:text-[hsl(var(--ff-fg))]">{t("nav.pricing")}</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-medium mb-4">{t("footer.company")}</div>
            <ul className="space-y-2 text-sm ff-text-muted">
              <li><Link to="/contact" className="hover:text-[hsl(var(--ff-fg))]">{t("nav.contact")}</Link></li>
              <li><a href="#" className="hover:text-[hsl(var(--ff-fg))]">{t("footer.privacy")}</a></li>
              <li><a href="#" className="hover:text-[hsl(var(--ff-fg))]">{t("footer.terms")}</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[hsl(var(--ff-border)/0.6)]">
          <div className="max-w-6xl mx-auto px-6 py-6 text-xs ff-text-muted flex justify-between">
            <span>© {new Date().getFullYear()} FiksFlow. {t("footer.rights")}</span>
            <span>{t("footer.crafted")}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}