import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Scale, Sparkles, AlertTriangle, Lightbulb, Users, Loader2, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { analyzeJob } from "@/lib/ai.functions";
import { isAdminEmail } from "@/lib/admin";

export const Route = createFileRoute("/employer")({
  component: EmployerDashboard,
  head: () => ({ meta: [{ title: "Employer Dashboard — SkillBridge Ethiopia" }] }),
});

type Analysis = Awaited<ReturnType<typeof analyzeJob>>;

function EmployerDashboard() {
  const { t } = useTranslation();
  const { user, profile, loading } = useAuth();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const fn = useServerFn(analyzeJob);

  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;
  if (isAdminEmail(user.email)) return <Navigate to="/admin" />;
  if (profile?.user_type !== "employer") return <Navigate to="/graduate" />;

  async function run() {
    if (desc.trim().length < 30) {
      toast.error(t("emp.tooShort"));
      return;
    }
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const result = await fn({ data: { jobTitle: title, jobDescription: desc } });
      setAnalysis(result);
      await supabase.from("employer_requests").insert({
        user_id: user!.id,
        job_title: title || null,
        job_description: desc,
        analysis: result as never,
        fairness_score: result.fairness_score,
      });
      toast.success(t("emp.done"));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        <header className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs">
            <Scale className="h-3 w-3 text-secondary" /> {t("emp.badge")}
          </div>
          <h1 className="text-4xl font-bold">{t("emp.title1")} <span className="gradient-text-emerald">{t("emp.title2")}</span>{t("emp.title3")}</h1>
          <p className="text-muted-foreground">{t("emp.sub")}</p>
        </header>

        <section className="glass rounded-3xl p-6 space-y-4">
          <div className="space-y-2">
            <div className="text-sm font-medium">{t("emp.jobTitle")}</div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("emp.jobTitlePh")} />
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium">{t("emp.desc")}</div>
            <Textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={t("emp.descPh")}
              className="min-h-[220px] bg-background/40"
            />
          </div>
          <Button onClick={run} disabled={analyzing} className="w-full md:w-auto bg-gradient-to-r from-secondary to-secondary text-secondary-foreground shadow-emerald-glow">
            {analyzing ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t("emp.running")}</>) : (<><Sparkles className="h-4 w-4 mr-2" /> {t("emp.run")}</>)}
          </Button>
        </section>

        {analysis && (
          <section className="space-y-6">
            <div className="glass-strong rounded-3xl p-8 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-secondary/30 blur-3xl" />
              <div className="relative grid gap-6 md:grid-cols-[200px_1fr] items-center">
                <div className="text-center">
                  <div className="text-6xl font-bold gradient-text-emerald">{analysis.fairness_score}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t("emp.score")}</div>
                  <Progress value={analysis.fairness_score} className="mt-3" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{t("emp.summary")}</div>
                  <p className="text-sm leading-relaxed">{analysis.summary}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4"><AlertTriangle className="h-5 w-5 text-destructive" /> <h3 className="text-lg font-semibold">{t("emp.exclusionary")}</h3></div>
                <ul className="space-y-3 text-sm">
                  {analysis.exclusionary_requirements.map((r, i) => (
                    <li key={i} className="rounded-xl border border-destructive/20 bg-destructive/5 p-3">
                      <div className="font-medium">{r.requirement}</div>
                      <div className="text-xs text-muted-foreground mt-1">{r.why}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4"><AlertTriangle className="h-5 w-5 text-warning" /> <h3 className="text-lg font-semibold">{t("emp.unrealistic")}</h3></div>
                <ul className="space-y-2 text-sm">
                  {analysis.unrealistic_requirements.map((u, i) => <li key={i} className="flex gap-2"><span className="text-warning">!</span> {u}</li>)}
                </ul>
              </div>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4"><FileText className="h-5 w-5 text-primary" /> <h3 className="text-lg font-semibold">{t("emp.rewrite")}</h3></div>
              <pre className="whitespace-pre-wrap text-sm leading-relaxed bg-background/40 rounded-2xl p-4 border border-white/10">{analysis.fairer_rewrite}</pre>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4"><Users className="h-5 w-5 text-secondary" /> <h3 className="text-lg font-semibold">{t("emp.otherRoles")}</h3></div>
                <ul className="space-y-3 text-sm">
                  {analysis.suggested_team_roles.map((r, i) => (
                    <li key={i}>
                      <div className="font-medium">{r.role}</div>
                      <div className="text-xs text-muted-foreground">{r.reason}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4"><Lightbulb className="h-5 w-5 text-warning" /> <h3 className="text-lg font-semibold">{t("emp.tips")}</h3></div>
                <ul className="space-y-2 text-sm">
                  {analysis.inclusive_language_tips.map((t, i) => <li key={i} className="flex gap-2"><span className="text-warning">→</span> {t}</li>)}
                </ul>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
