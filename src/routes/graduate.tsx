import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FileText, Upload, Sparkles, TrendingUp, Lightbulb, Target, MessageSquare, Briefcase, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { analyzeResume } from "@/lib/ai.functions";
import { isAdminEmail } from "@/lib/admin";

export const Route = createFileRoute("/graduate")({
  component: GraduateDashboard,
  head: () => ({ meta: [{ title: "Graduate Dashboard — SkillBridge Ethiopia" }] }),
});

type Analysis = Awaited<ReturnType<typeof analyzeResume>>;

function GraduateDashboard() {
  const { t } = useTranslation();
  const { user, profile, loading } = useAuth();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const analyzeFn = useServerFn(analyzeResume);

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/auth" />;
  if (isAdminEmail(user.email)) return <Navigate to="/admin" />;
  if (profile?.user_type === "employer") return <Navigate to="/employer" />;

  async function handleFile(file: File) {
    setFileName(file.name);
    if (file.type === "application/pdf") {
      toast.info(t("grad.pdfDetected"));
    } else {
      const txt = await file.text();
      setText(txt);
    }
  }

  async function runAnalysis() {
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const resumeText = text.trim();
      const result = await analyzeFn({ data: { resumeText } });
      setAnalysis(result);
      await supabase.from("resumes").insert({
        user_id: user!.id,
        resume_text: resumeText,
        file_name: fileName,
        analysis: result as never,
        employability_score: result.employability_score,
      });
      toast.success(t("grad.done"));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t("grad.failed"));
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
            <Sparkles className="h-3 w-3 text-primary" /> {t("grad.badge")}
          </div>
          <h1 className="text-4xl font-bold">{t("grad.title1")} <span className="gradient-text">{t("grad.title2")}</span></h1>
          <p className="text-muted-foreground">{t("grad.sub")}</p>
        </header>

        {/* Upload */}
        <section className="grid gap-6 md:grid-cols-2">
          <div
            className="glass rounded-3xl p-8 border-dashed border-2 border-white/10 hover:border-primary/40 transition cursor-pointer"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f) handleFile(f);
            }}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt,.md"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <div className="text-center space-y-3">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                <Upload className="h-6 w-6" />
              </div>
              <div className="font-semibold">{t("grad.upload")}</div>
              <div className="text-sm text-muted-foreground">{t("grad.uploadHint")}</div>
              {fileName && (
                <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs">
                  <FileText className="h-3 w-3" /> {fileName}
                </div>
              )}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 space-y-3">
            <Label>{t("grad.paste")}</Label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("grad.pastePh")}
              className="min-h-[180px] bg-background/40"
            />
            <Button
              onClick={runAnalysis}
              disabled={analyzing}
              className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow"
            >
              {analyzing ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t("grad.analyzing")}</>) : (<><Sparkles className="h-4 w-4 mr-2" /> {t("grad.analyze")}</>)}
            </Button>
          </div>
        </section>

        {analyzing && (
          <div className="glass rounded-3xl p-8 text-center space-y-4">
            <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
            <div className="text-sm text-muted-foreground">{t("grad.reading")}</div>
          </div>
        )}

        {analysis && (
          <section className="space-y-6">
            <ScoreCard score={analysis.employability_score} summary={analysis.summary} scoreLabel={t("grad.score")} summaryLabel={t("grad.summary")} />
            <div className="grid gap-5 md:grid-cols-2">
              <ListCard icon={TrendingUp} title={t("grad.strengths")} items={analysis.strengths} tone="emerald" />
              <ListCard icon={Target} title={t("grad.weaknesses")} items={analysis.weaknesses} tone="amber" />
              <ListCard icon={Lightbulb} title={t("grad.missing")} items={analysis.missing_skills} tone="accent" />
              <ListCard icon={Briefcase} title={t("grad.careers")} items={analysis.career_paths} tone="emerald" />
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="flex items-center gap-2 mb-4"><Sparkles className="h-5 w-5 text-primary" /> <h3 className="text-lg font-semibold">{t("grad.recommended")}</h3></div>
              <div className="grid gap-3 md:grid-cols-2">
                {analysis.recommended_skills.map((s, i) => (
                  <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="font-medium">{s.skill}</div>
                    <div className="text-sm text-muted-foreground mt-1">{s.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4"><MessageSquare className="h-5 w-5 text-secondary" /> <h3 className="text-lg font-semibold">{t("grad.practice")}</h3></div>
                <ol className="space-y-3 list-decimal list-inside text-sm">
                  {analysis.interview_questions.map((q, i) => <li key={i}>{q}</li>)}
                </ol>
              </div>
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4"><Lightbulb className="h-5 w-5 text-warning" /> <h3 className="text-lg font-semibold">{t("grad.sideIdeas")}</h3></div>
                <ul className="space-y-3 text-sm">
                  {analysis.side_income_ideas.map((i, idx) => (
                    <li key={idx} className="flex gap-2"><span className="text-primary">→</span> {i}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="text-sm font-medium">{children}</div>;
}

function FullPageLoader() {
  return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
}

function ScoreCard({ score, summary, scoreLabel, summaryLabel }: { score: number; summary: string; scoreLabel: string; summaryLabel: string }) {
  const tone = score >= 75 ? "emerald" : score >= 50 ? "amber" : "destructive";
  return (
    <div className="glass-strong rounded-3xl p-8 relative overflow-hidden">
      <div className={`absolute -top-10 -right-10 h-48 w-48 rounded-full blur-3xl ${tone === "emerald" ? "bg-secondary/30" : tone === "amber" ? "bg-primary/30" : "bg-destructive/30"}`} />
      <div className="relative grid gap-6 md:grid-cols-[200px_1fr] items-center">
        <div className="text-center">
          <div className="text-6xl font-bold gradient-text">{score}</div>
          <div className="text-xs text-muted-foreground mt-1">{scoreLabel}</div>
          <Progress value={score} className="mt-3" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{summaryLabel}</div>
          <p className="text-sm leading-relaxed">{summary}</p>
        </div>
      </div>
    </div>
  );
}

function ListCard({ icon: Icon, title, items, tone }: { icon: React.ComponentType<{ className?: string }>; title: string; items: string[]; tone: "emerald" | "amber" | "accent" }) {
  const color = tone === "emerald" ? "text-secondary" : tone === "amber" ? "text-primary" : "text-accent";
  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex items-center gap-2 mb-4"><Icon className={`h-5 w-5 ${color}`} /> <h3 className="text-lg font-semibold">{title}</h3></div>
      <ul className="space-y-2 text-sm">
        {items.map((it, i) => <li key={i} className="flex gap-2"><span className={color}>•</span> {it}</li>)}
      </ul>
    </div>
  );
}
