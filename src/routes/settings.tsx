import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { KeyRound, User, Settings as SettingsIcon, Loader2, Eye, EyeOff } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
  head: () => ({ meta: [{ title: "Settings — SkillBridge Ethiopia" }] }),
});

function SettingsPage() {
  const { t } = useTranslation();
  const { user, profile, loading } = useAuth();
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);

  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPw.length < 6) return toast.error(t("settings.tooShort"));
    if (newPw !== confirmPw) return toast.error(t("settings.mismatch"));
    setSaving(true);
    try {
      // Re-verify current password when present (best-effort)
      if (currentPw && user?.email) {
        const { error: signErr } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPw });
        if (signErr) throw new Error("Current password incorrect");
      }
      const { error } = await supabase.auth.updateUser({ password: newPw });
      if (error) throw error;
      toast.success(t("settings.updated"));
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10 space-y-8">
        <header className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs">
            <SettingsIcon className="h-3 w-3 text-primary" /> {t("settings.title")}
          </div>
          <h1 className="text-4xl font-bold">{t("settings.title")}</h1>
          <p className="text-muted-foreground">{t("settings.sub")}</p>
        </header>

        <section className="glass rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 mb-2"><User className="h-5 w-5 text-primary" /><h2 className="text-lg font-semibold">{t("settings.account")}</h2></div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground text-xs">{t("settings.emailLabel")}</div>
              <div className="font-medium">{user.email}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">{t("settings.roleLabel")}</div>
              <div className="font-medium capitalize">{profile?.user_type ?? "—"}</div>
            </div>
          </div>
        </section>

        <section className="glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-secondary" /><h2 className="text-lg font-semibold">{t("settings.changePassword")}</h2></div>
          <form onSubmit={updatePassword} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("settings.currentPassword")}</Label>
              <PwInput value={currentPw} onChange={setCurrentPw} show={showPw} />
            </div>
            <div className="space-y-2">
              <Label>{t("settings.newPassword")}</Label>
              <PwInput value={newPw} onChange={setNewPw} show={showPw} />
            </div>
            <div className="space-y-2">
              <Label>{t("settings.confirmPassword")}</Label>
              <PwInput value={confirmPw} onChange={setConfirmPw} show={showPw} />
            </div>
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setShowPw(v => !v)} className="text-xs text-muted-foreground inline-flex items-center gap-1 hover:text-foreground">
                {showPw ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {showPw ? t("auth.hidePassword") : t("auth.showPassword")}
              </button>
              <Button type="submit" disabled={saving} className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t("settings.update")}
              </Button>
            </div>
          </form>
        </section>

        <section className="glass rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">{t("settings.preferences")}</h2>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{t("settings.language")}:</span>
              <LanguageSwitcher />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{t("settings.theme")}:</span>
              <ThemeSwitcher />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function PwInput({ value, onChange, show }: { value: string; onChange: (v: string) => void; show: boolean }) {
  return (
    <Input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} minLength={6} />
  );
}
