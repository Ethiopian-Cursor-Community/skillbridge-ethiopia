import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Sparkles, GraduationCap, Building2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({ meta: [{ title: "Sign in — SkillBridge Ethiopia" }] }),
});

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.7 39.7 16.3 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2C41.4 35.6 44 30.2 44 24c0-1.3-.1-2.4-.4-3.5z"/>
    </svg>
  );
}

function AuthPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<"graduate" | "employer">("graduate");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (isAdminEmail(user.email)) navigate({ to: "/admin" });
      else if (!profile?.full_name) navigate({ to: "/profile-setup" });
      else navigate({ to: profile.user_type === "employer" ? "/employer" : "/graduate" });
    }
  }, [user, profile, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName, user_type: userType },
          },
        });
        if (error) throw error;
        toast.success(t("auth.welcome"));
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success(t("auth.signedIn"));
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error instanceof Error ? result.error : new Error(String(result.error));
      // If not redirected, session is already set; effect above handles routing.
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background bg-hero-gradient grid place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-semibold">SkillBridge Ethiopia</span>
        </Link>

        <div className="glass-strong rounded-3xl p-8 shadow-elegant">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")}>
            <TabsList className="grid grid-cols-2 mb-6 w-full">
              <TabsTrigger value="signup">{t("auth.createAccount")}</TabsTrigger>
              <TabsTrigger value="signin">{t("auth.signIn")}</TabsTrigger>
            </TabsList>

            <Button
              type="button"
              variant="outline"
              className="w-full mb-4 bg-white/5 hover:bg-white/10"
              onClick={handleGoogle}
              disabled={googleLoading}
            >
              <GoogleIcon />
              <span className="ml-2">{googleLoading ? t("auth.please") : t("auth.continueGoogle")}</span>
            </Button>

            <div className="relative my-4 flex items-center">
              <div className="flex-1 border-t border-border/50" />
              <span className="px-3 text-xs uppercase tracking-wider text-muted-foreground">{t("auth.or")}</span>
              <div className="flex-1 border-t border-border/50" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <TabsContent value="signup" className="space-y-4 mt-0">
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
                      <button
                        key={o.v}
                        type="button"
                        onClick={() => setUserType(o.v)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${userType === o.v ? "border-primary bg-primary/10" : "border-border hover:border-white/20"}`}
                      >
                        <o.icon className="h-4 w-4" /> {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <div className="space-y-2">
                <Label>{t("auth.email")}</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>{t("auth.password")}</Label>
                  {mode === "signin" && (
                    <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                      {t("auth.forgot")}
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow">
                {loading ? t("auth.please") : mode === "signup" ? t("auth.createAccount") : t("auth.signIn")}
              </Button>
              <div className="text-center pt-1">
                <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition">
                  {t("auth.backHome")}
                </Link>
              </div>
            </form>
          </Tabs>
        </div>
        <p className="text-center text-xs text-muted-foreground mt-6">{t("auth.terms")}</p>
      </div>
    </div>
  );
}
