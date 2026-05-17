import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Sparkles, Brain, Languages, Scale, Rocket, Shield, ArrowRight, GraduationCap, Building2, MessageSquare, BarChart3 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "SkillBridge Ethiopia — Empowering Ethiopian Talent Through AI" },
      { name: "description", content: "AI-powered, multilingual platform that connects Ethiopian graduates with employers based on real skills." },
    ],
  }),
});

function Landing() {
  const { t } = useTranslation();

  const stats = [
    { value: "3M+", label: t("stats.graduatesSeeking") },
    { value: "19%", label: t("stats.unemployment") },
    { value: "4", label: t("stats.languages") },
    { value: "AI", label: t("stats.matching") },
  ];

  const features = [
    { icon: Brain, title: t("features.coachTitle"), desc: t("features.coachDesc"), grad: "from-primary to-primary-glow" },
    { icon: Scale, title: t("features.fairTitle"), desc: t("features.fairDesc"), grad: "from-secondary to-secondary" },
    { icon: Languages, title: t("features.langTitle"), desc: t("features.langDesc"), grad: "from-accent to-accent" },
    { icon: Rocket, title: t("features.sideTitle"), desc: t("features.sideDesc"), grad: "from-primary to-secondary" },
    { icon: Shield, title: t("features.skillTitle"), desc: t("features.skillDesc"), grad: "from-secondary to-primary" },
    { icon: MessageSquare, title: t("features.interviewTitle"), desc: t("features.interviewDesc"), grad: "from-accent to-primary" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="relative">
        <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
        <Navbar />

        <section className="relative mx-auto max-w-7xl px-6 pt-12 pb-24 md:pt-20 md:pb-32">
          <div className="grid gap-12 md:grid-cols-2 items-center">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-muted-foreground">{t("hero.badge")}</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold leading-[1.05]">
                {t("hero.title1")} <span className="gradient-text">{t("hero.titleHi")}</span> {t("hero.title2")}
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl">{t("hero.sub")}</p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow hover:opacity-90">
                  <Link to="/graduate">
                    {t("hero.ctaGrad")} <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-secondary/40 hover:bg-secondary/10">
                  <Link to="/employer">{t("hero.ctaEmp")}</Link>
                </Button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
                {stats.map((s) => (
                  <div key={s.label} className="glass rounded-2xl p-4">
                    <div className="text-2xl font-bold gradient-text">{s.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-6 bg-gradient-to-tr from-primary/30 via-secondary/20 to-accent/30 blur-3xl rounded-full animate-pulse-glow" />
              <img
                src={heroImg}
                alt="AI neural network representing Ethiopian talent connections"
                width={1536}
                height={1024}
                className="relative rounded-3xl shadow-elegant border border-white/10 animate-float"
              />
            </div>
          </div>
        </section>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs mb-4">
            <Brain className="h-3.5 w-3.5 text-secondary" />
            <span className="text-muted-foreground">{t("features.sectionBadge")}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold">{t("features.sectionTitle1")} <span className="gradient-text-emerald">{t("features.sectionTitle2")}</span></h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group relative glass rounded-3xl p-7 hover:border-primary/30 transition">
              <div className={`inline-grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${f.grad} text-primary-foreground mb-5`}>
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="glass-strong rounded-[2rem] p-10 md:p-16 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative grid gap-10 md:grid-cols-2 items-center">
            <div>
              <Languages className="h-10 w-10 text-secondary mb-4" />
              <h2 className="text-4xl font-bold mb-4">{t("multilingual.title1")} <span className="gradient-text-emerald">{t("multilingual.title2")}</span></h2>
              <p className="text-muted-foreground mb-6 max-w-md">{t("multilingual.sub")}</p>
              <Button asChild className="bg-gradient-to-r from-secondary to-secondary text-secondary-foreground hover:opacity-90 shadow-emerald-glow">
                <Link to="/chat">{t("multilingual.try")} <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: "English", sample: "Tell me your top skills." },
                { name: "አማርኛ Amharic", sample: "ምርጥ ችሎታህን ንገረኝ።" },
                { name: "Afaan Oromoo", sample: "Dandeettii ati qabdu natti himi." },
                { name: "ትግርኛ Tigrigna", sample: "ናይ ሞያኻ ንገረኒ።" },
              ].map((l) => (
                <div key={l.name} className="glass rounded-2xl p-5">
                  <div className="text-xs text-muted-foreground mb-2">{l.name}</div>
                  <div className="text-sm">{l.sample}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { icon: GraduationCap, to: "/graduate", title: t("paths.gradTitle"), desc: t("paths.gradDesc"), cta: t("paths.gradCta"), grad: "from-primary/30 to-primary/5" },
            { icon: Building2, to: "/employer", title: t("paths.empTitle"), desc: t("paths.empDesc"), cta: t("paths.empCta"), grad: "from-secondary/30 to-secondary/5" },
          ].map((c) => (
            <Link key={c.to} to={c.to as "/graduate"} className={`group relative overflow-hidden rounded-3xl p-10 bg-gradient-to-br ${c.grad} border border-white/10 hover:border-white/20 transition`}>
              <c.icon className="h-12 w-12 mb-5" />
              <h3 className="text-3xl font-bold mb-3">{c.title}</h3>
              <p className="text-muted-foreground max-w-md mb-6">{c.desc}</p>
              <span className="inline-flex items-center gap-2 text-sm font-medium">
                {c.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="glass rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <BarChart3 className="h-8 w-8 text-accent mb-3" />
            <h3 className="text-2xl font-bold">{t("adminCta.title")}</h3>
            <p className="text-muted-foreground mt-2 max-w-xl">{t("adminCta.sub")}</p>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link to="/admin">{t("adminCta.cta")}</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
