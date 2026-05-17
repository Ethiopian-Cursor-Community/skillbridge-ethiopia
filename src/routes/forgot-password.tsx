import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Sparkles, ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
  head: () => ({ meta: [{ title: "Reset password — SkillBridge Ethiopia" }] }),
});

function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSentTo(email);
      toast.success(t("auth.emailSent"));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send reset link");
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
            <h1 className="text-2xl font-bold">{t("auth.resetTitle")}</h1>
            <p className="text-sm text-muted-foreground">{t("auth.resetSub")}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {sentTo && (
              <div className="rounded-2xl border border-primary/20 bg-primary/10 p-4 text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <MailCheck className="h-4 w-4 text-primary" /> Check your inbox
                </div>
                <p className="mt-2 text-muted-foreground">
                  We sent a password reset link to <span className="text-foreground">{sentTo}</span>. Click the link in the email to open the new password page.
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label>{t("auth.email")}</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow">
              {loading ? t("auth.please") : sentTo ? "Send another reset link" : t("auth.sendLink")}
            </Button>
          </form>
          <Link to="/auth" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> {t("auth.backToSignIn")}
          </Link>
        </div>
      </div>
    </div>
  );
}
