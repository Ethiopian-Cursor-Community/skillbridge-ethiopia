import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Award,
  Briefcase,
  CalendarDays,
  Edit3,
  GraduationCap,
  Mail,
  MessageSquare,
  Save,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Profile - SkillBridge Ethiopia" }] }),
});

type UserType = "graduate" | "employer";
type ProfileStats = {
  totalAnalyses: number;
  latestScore: number | null;
  latestDate: string | null;
};

function ProfilePage() {
  const { user, profile, loading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<UserType>("graduate");
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<ProfileStats>({ totalAnalyses: 0, latestScore: null, latestDate: null });

  useEffect(() => {
    setFullName(profile?.full_name ?? user?.user_metadata?.full_name ?? "");
    setUserType(profile?.user_type === "employer" ? "employer" : "graduate");
  }, [profile, user]);

  useEffect(() => {
    if (!user) return;

    async function loadStats() {
      const isEmployer = profile?.user_type === "employer";
      const table = isEmployer ? "employer_requests" : "resumes";
      const scoreColumn = isEmployer ? "fairness_score" : "employability_score";

      const { data, count } = await supabase
        .from(table)
        .select(`${scoreColumn}, created_at`, { count: "exact" })
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      const latest = data?.[0] as Record<string, string | number | null> | undefined;
      setStats({
        totalAnalyses: count ?? 0,
        latestScore: typeof latest?.[scoreColumn] === "number" ? latest[scoreColumn] : null,
        latestDate: typeof latest?.created_at === "string" ? latest.created_at : null,
      });
    }

    loadStats();
  }, [profile?.user_type, user]);

  const initials = useMemo(() => {
    const source = fullName || user?.email || "SB";
    return source
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }, [fullName, user?.email]);

  if (loading) {
    return <div className="min-h-screen grid place-items-center text-sm text-muted-foreground">Loading profile...</div>;
  }

  if (!user) return <Navigate to="/auth" />;

  const dashboardPath = userType === "employer" ? "/employer" : "/graduate";
  const roleLabel = userType === "employer" ? "Employer" : "Graduate";

  async function saveProfile() {
    if (!user) return;
    if (!fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName.trim(),
        user_type: userType,
      });
      if (error) throw error;
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        <section className="relative overflow-hidden glass-strong rounded-3xl p-8">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />
          <div className="absolute -bottom-20 left-16 h-56 w-56 rounded-full bg-secondary/20 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                SkillBridge profile
              </div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-primary to-secondary text-3xl font-bold text-primary-foreground shadow-glow">
                  {initials || "SB"}
                </div>
                <div>
                  <h1 className="text-4xl font-bold">{fullName || "Complete your profile"}</h1>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1">
                      <Mail className="h-3.5 w-3.5" /> {user.email}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1">
                      {userType === "employer" ? <Briefcase className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
                      {roleLabel}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow">
                  <Link to={dashboardPath as "/graduate"}>{userType === "employer" ? "Open employer tools" : "Open graduate tools"}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/chat">
                    <MessageSquare className="h-4 w-4 mr-2" /> Ask SkillBridge AI
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/settings">
                    <Settings className="h-4 w-4 mr-2" /> Settings
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <ProfileStat icon={Award} label="Latest score" value={stats.latestScore == null ? "No score yet" : `${stats.latestScore}/100`} />
              <ProfileStat icon={Edit3} label="Analyses saved" value={String(stats.totalAnalyses)} />
              <ProfileStat icon={CalendarDays} label="Latest activity" value={stats.latestDate ? new Date(stats.latestDate).toLocaleDateString() : "Not yet"} />
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <div className="glass rounded-3xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Profile details</h2>
              <p className="text-sm text-muted-foreground">Keep your account ready for personalized career guidance.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Full name</Label>
                <Input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Selamawit T." />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user.email ?? ""} disabled />
              </div>
            </div>

            <div className="space-y-2">
              <Label>I am using SkillBridge as</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                <RoleButton
                  active={userType === "graduate"}
                  icon={GraduationCap}
                  title="Graduate"
                  description="Build skills, review resumes, and prepare for interviews."
                  onClick={() => setUserType("graduate")}
                />
                <RoleButton
                  active={userType === "employer"}
                  icon={Briefcase}
                  title="Employer"
                  description="Write fair job posts and identify skill-based roles."
                  onClick={() => setUserType("employer")}
                />
              </div>
            </div>

            <Button onClick={saveProfile} disabled={saving} className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
              <Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save profile"}
            </Button>
          </div>

          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Next best steps</h2>
            </div>
            <div className="space-y-3 text-sm">
              {(userType === "employer" ? employerSteps : graduateSteps).map((step) => (
                <div key={step} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-muted-foreground">
                  {step}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

const graduateSteps = [
  "Paste your latest resume and get a SkillBridge employability score.",
  "Ask the AI chat for interview practice in your preferred language.",
  "Review missing skills and choose one practical skill to learn this week.",
];

const employerSteps = [
  "Analyze your next job description for fairness and realistic requirements.",
  "Rewrite requirements around skills instead of credentials.",
  "Use SkillBridge AI to draft interview questions for junior talent.",
];

function ProfileStat({ icon: Icon, label, value }: { icon: typeof Award; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" /> {label}
      </div>
      <div className="mt-2 text-lg font-semibold">{value}</div>
    </div>
  );
}

function RoleButton({
  active,
  icon: Icon,
  title,
  description,
  onClick,
}: {
  active: boolean;
  icon: typeof GraduationCap;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        active ? "border-primary bg-primary/10 shadow-glow" : "border-white/10 bg-white/5 hover:border-white/20"
      }`}
    >
      <div className="flex items-center gap-2 font-medium">
        <Icon className="h-4 w-4 text-primary" /> {title}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{description}</p>
    </button>
  );
}
