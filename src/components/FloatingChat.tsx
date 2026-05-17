import { useState } from "react";
import { useLocation, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import { MessageCircle, X, Send, Sparkles, Maximize2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const LANGUAGES = ["English", "Amharic", "Afaan Oromoo", "Tigrigna"] as const;

export function FloatingChat() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const location = useLocation();

  // Hide on dedicated chat & auth pages to avoid duplication
  const hidden = location.pathname.startsWith("/chat") ||
    location.pathname.startsWith("/auth") ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password") ||
    location.pathname.startsWith("/profile-setup");

  const langMap: Record<string, string> = { en: "English", am: "Amharic", om: "Afaan Oromoo", ti: "Tigrigna" };
  const language = langMap[i18n.resolvedLanguage ?? "en"] ?? "English";

  const { messages, sendMessage, status } = useChat({
    id: "floating",
    transport: new DefaultChatTransport({ api: "/api/chat", body: { language } }),
  });

  const isLoading = status === "submitted" || status === "streaming";

  if (hidden) return null;

  function send() {
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput("");
  }

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t("chat.open")}
          className="fixed bottom-5 right-5 z-50 group flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-primary-foreground px-4 py-3 shadow-glow hover:scale-105 transition"
        >
          <div className="relative">
            <MessageCircle className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
          </div>
          <span className="hidden sm:inline text-sm font-medium">{t("chat.floatingTitle")}</span>
        </button>
      )}

      {/* Panel */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[min(380px,calc(100vw-2rem))] h-[min(560px,calc(100vh-2rem))] glass-strong rounded-2xl shadow-elegant flex flex-col overflow-hidden border border-white/10 animate-in slide-in-from-bottom-4 fade-in duration-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="text-sm font-medium">{t("chat.title")}</div>
            </div>
            <div className="flex items-center gap-1">
              <Link to="/chat" onClick={() => setOpen(false)} className="p-1.5 rounded-md hover:bg-white/10 text-muted-foreground" aria-label="Expand">
                <Maximize2 className="h-4 w-4" />
              </Link>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-md hover:bg-white/10 text-muted-foreground" aria-label={t("chat.close")}>
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.length === 0 && (
              <div className="text-center py-8 px-2 space-y-3">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground animate-pulse-glow">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="text-base font-semibold gradient-text">{t("chat.greeting")}</div>
                <div className="text-xs text-muted-foreground">{t("chat.ask", { lang: language })}</div>
              </div>
            )}
            {messages.map((m: UIMessage) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-white/5 border border-white/10"}`}>
                  {m.role === "user" ? (
                    <span>{extractText(m)}</span>
                  ) : (
                    <div className="prose prose-sm prose-invert max-w-none">
                      <ReactMarkdown>{extractText(m)}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-3 py-2 bg-white/5 border border-white/10 text-xs text-muted-foreground inline-flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" /> ...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="border-t border-white/10 p-2 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chat.message", { lang: language })}
              className="flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" size="icon-sm" disabled={!input.trim() || isLoading} className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}

function extractText(m: UIMessage): string {
  return (m.parts ?? []).map((p) => (p.type === "text" ? p.text : "")).join("");
}
