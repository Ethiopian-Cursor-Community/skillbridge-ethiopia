import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Users, FileText, Briefcase, Brain, TrendingUp, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/admin")({
  component: Admin,
  head: () => ({ meta: [{ title: "Admin Insights — SkillBridge Ethiopia" }] }),
});

type Stats = { graduates: number; employers: number; resumes: number; jobs: number; topSkills: { skill: string; count: number }[] };

function Admin() {
  const { t } = useTranslation();
  const { user, profile, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const allowed = isAdminEmail(user?.email);

  useEffect(() => {
    if (!allowed) return;
    (async () => {
      const [{ count: gradCount }, { count: empCount }, { count: resCount }, { count: jobCount }, resumes] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("user_type", "graduate"),
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("user_type", "employer"),
        supabase.from("resumes").select("*", { count: "exact", head: true }),
        supabase.from("employer_requests").select("*", { count: "exact", head: true }),
        supabase.from("resumes").select("analysis").limit(50),
      ]);
      const skillMap = new Map<string, number>();
      (resumes.data ?? []).forEach((r) => {
        const a = r.analysis as { recommended_skills?: { skill: string }[] } | null;
        a?.recommended_skills?.forEach((s) => skillMap.set(s.skill, (skillMap.get(s.skill) ?? 0) + 1));
      });
      const topSkills = [...skillMap.entries()]
        .sort((a, b) => b[1] - a[1]).slice(0, 8).map(([skill, count]) => ({ skill, count }));

      setStats({
        graduates: gradCount ?? 0,
        employers: empCount ?? 0,
        resumes: resCount ?? 0,
        jobs: jobCount ?? 0,
        topSkills: topSkills.length ? topSkills : [
          { skill: "JavaScript", count: 12 }, { skill: "React", count: 9 }, { skill: "Communication", count: 7 },
          { skill: "Data analysis", count: 6 }, { skill: "Python", count: 5 }, { skill: "SQL", count: 4 },
        ],
      });
    })();
  }, [allowed]);

  if (authLoading) {
    return <div className="min-h-screen bg-background"><Navbar /><div className="grid place-items-center py-32 text-muted-foreground">Loading…</div></div>;
  }
  if (!user) return <Navigate to="/auth" />;
  if (!allowed) {
    return <Navigate to={profile?.user_type === "employer" ? "/employer" : "/graduate"} />;
  }
  if (!stats) return <div className="min-h-screen bg-background"><Navbar /><div className="grid place-items-center py-32 text-muted-foreground">...</div></div>;

  const cards = [
    { icon: Users, label: t("admin.graduates"), value: stats.graduates, tone: "from-primary to-primary-glow" },
    { icon: Briefcase, label: t("admin.employers"), value: stats.employers, tone: "from-secondary to-secondary" },
    { icon: FileText, label: t("admin.resumes"), value: stats.resumes, tone: "from-accent to-accent" },
    { icon: Brain, label: t("admin.jobs"), value: stats.jobs, tone: "from-primary to-secondary" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-10 space-y-8">
        <header className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs">
            <TrendingUp className="h-3 w-3 text-accent" /> {t("admin.badge")}
          </div>
          <h1 className="text-4xl font-bold">{t("admin.title1")} <span className="gradient-text">{t("admin.title2")}</span></h1>
          <p className="text-muted-foreground">{t("admin.sub")}</p>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className="glass rounded-3xl p-6">
              <div className={`inline-grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${c.tone} text-primary-foreground mb-4`}>
                <c.icon className="h-5 w-5" />
              </div>
              <div className="text-3xl font-bold">{c.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{c.label}</div>
            </div>
          ))}
        </section>

        <section className="glass rounded-3xl p-6">
          <h2 className="text-lg font-semibold mb-4">{t("admin.topSkills")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topSkills}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="skill" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <Tooltip contentStyle={{ background: "rgba(20,20,40,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                <Bar dataKey="count" fill="oklch(0.78 0.16 65)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </div>
  );
}
