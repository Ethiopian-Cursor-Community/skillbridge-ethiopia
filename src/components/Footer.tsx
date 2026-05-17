import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border/50 mt-24">
      <div className="mx-auto max-w-7xl px-6 py-12 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-display font-semibold">SkillBridge Ethiopia</span>
          </div>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">{t("footer.tagline")}</p>
        </div>
        <div>
          <div className="text-sm font-medium mb-3">{t("footer.platform")}</div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>{t("footer.forGrads")}</li>
            <li>{t("footer.forEmp")}</li>
            <li>{t("footer.multilingual")}</li>
            <li>{t("footer.insights")}</li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-medium mb-3">{t("footer.languages")}</div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>English</li>
            <li>አማርኛ Amharic</li>
            <li>Afaan Oromoo</li>
            <li>ትግርኛ Tigrigna</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-6 py-5 text-xs text-muted-foreground flex justify-between">
          <span>© {new Date().getFullYear()} SkillBridge Ethiopia.</span>
          <span>{t("footer.rights")}</span>
        </div>
      </div>
    </footer>
  );
}
