import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Menu, X, Sparkles, LogOut, Settings, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { isAdminEmail } from "@/lib/admin";

export function Navbar() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const admin = isAdminEmail(user?.email);
  const role = profile?.user_type;
  // Role-based nav: signed-in users only see their own dashboard link.
  const allLinks: { to: string; label: string; show: boolean }[] = [
    { to: "/graduate", label: t("nav.graduate"), show: !user || (!admin && role === "graduate") },
    { to: "/employer", label: t("nav.employer"), show: !user || (!admin && role === "employer") },
    { to: "/chat", label: t("nav.chat"), show: !user },
    { to: "/admin", label: t("nav.admin"), show: admin },
  ];
  const links = allLinks.filter((l) => l.show);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative">
            <div className="absolute inset-0 rounded-lg bg-primary/40 blur-md group-hover:bg-primary/60 transition" />
            <div className="relative grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
          <div className="font-display text-lg font-semibold tracking-tight">
            SkillBridge<span className="text-primary"> Ethiopia</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex glass-strong rounded-full px-2 py-1.5">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to as "/graduate"}
              className="rounded-full px-4 py-1.5 text-sm text-muted-foreground transition hover:text-foreground hover:bg-white/5"
              activeProps={{ className: "rounded-full px-4 py-1.5 text-sm text-foreground bg-white/10" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeSwitcher />
          {user ? (
            <>
              <Button variant="ghost" size="icon-sm" onClick={() => navigate({ to: "/profile" })} aria-label="Profile">
                <UserRound className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => navigate({ to: "/settings" })} aria-label={t("nav.settings")}>
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                <LogOut className="h-4 w-4 mr-2" /> {t("nav.signout")}
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={() => navigate({ to: "/auth" })}
              className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground hover:opacity-90 shadow-glow ml-1"
            >
              {t("nav.getStarted")}
            </Button>
          )}
        </div>

        <div className="md:hidden flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeSwitcher />
          <button
            className="rounded-md p-2 hover:bg-white/5"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden mx-4 mb-3 glass-strong rounded-2xl p-4 space-y-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to as "/graduate"}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-4 py-2 text-sm hover:bg-white/5"
            >
              {l.label}
            </Link>
          ))}
          {user && (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} className="block rounded-lg px-4 py-2 text-sm hover:bg-white/5">
                Profile
              </Link>
              <Link to="/settings" onClick={() => setOpen(false)} className="block rounded-lg px-4 py-2 text-sm hover:bg-white/5">
                {t("nav.settings")}
              </Link>
            </>
          )}
          <div className="pt-2">
            {user ? (
              <Button variant="ghost" className="w-full" onClick={() => signOut()}>
                {t("nav.signout")}
              </Button>
            ) : (
              <Button
                className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground"
                onClick={() => {
                  setOpen(false);
                  navigate({ to: "/auth" });
                }}
              >
                {t("nav.getStarted")}
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
