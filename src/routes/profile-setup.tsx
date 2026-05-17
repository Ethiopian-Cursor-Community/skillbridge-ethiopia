import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Sparkles, GraduationCap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/profile-setup")({
  component: ProfileSetupPage,
  head: () => ({ meta: [{ title: "Complete profile — SkillBridge Ethiopia" }] }),
});

function ProfileSetupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<"graduate" | "employer">("graduate");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/auth" });
    if (profile?.full_name) setFullName(profile.full_name);
    if (profile?.user_type === "employer" || profile?.user_type === "graduate") setUserType(profile.user_type);
    else if (user?.user_metadata?.full_name && !fullName) setFullName(user.user_metadata.full_name as string);
  }, [authLoading, user, profile, navigate, fullName]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName,
        user_type: userType,
      });
      if (error) throw error;
      toast.success("Profile saved");
      navigate({ to: userType === "employer" ? "/employer" : "/graduate" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background bg-hero-gradient grid place-items-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-semibold">SkillBridge Ethiopia</span>
        </Link>

        <div className="glass-strong rounded-3xl p-8 shadow-elegant space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">{t("auth.completeProfile")}</h1>
            <p className="text-sm text-muted-foreground">{t("auth.completeSub")}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("auth.fullName")}</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Selamawit T." required />
            </div>
            <div className="space-y-2">
              <Label>{t("auth.iAm")}</Label>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { v: "graduate" as const, label: t("auth.graduate"), icon: GraduationCap },
                  { v: "employer" as const, label: t("auth.employer"), icon: Building2 },
                ]).map((o) => (
                  <button key={o.v} type="button" onClick={() => setUserType(o.v)} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${userType === o.v ? "border-primary bg-primary/10" : "border-border hover:border-white/20"}`}>
                    <o.icon className="h-4 w-4" /> {o.label}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" disabled={loading || !fullName} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow">
              {loading ? t("auth.please") : t("auth.save")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
