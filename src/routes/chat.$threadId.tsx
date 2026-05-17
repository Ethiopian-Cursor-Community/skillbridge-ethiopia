import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Sparkles, Mic } from "lucide-react";
import ReactMarkdown from "react-markdown";
import {
  Conversation, ConversationContent, ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput, PromptInputTextarea, PromptInputSubmit, PromptInputFooter,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { loadThreads, saveThreads, type Thread } from "./chat";

export const Route = createFileRoute("/chat/$threadId")({
  component: ThreadView,
});

const LANGUAGES = ["English", "Amharic", "Afaan Oromoo", "Tigrigna"] as const;
const STARTERS: Record<string, string[]> = {
  English: [
    "What skills should I learn for the Ethiopian tech market?",
    "Help me prepare for a junior developer interview",
    "I have a degree but no experience — what now?",
  ],
  Amharic: ["ለቴክ ስራ ምን ችሎታ ያስፈልገኛል?", "የቃለ መጠይቅ ዝግጅት እርዳኝ"],
  "Afaan Oromoo": ["Dandeettii akkamiitu na barbaachisa?", "Gaaffii af-gaaffii na qopheessi"],
  Tigrigna: ["ኣየናይ ሞያ ክመሃር ኣለኒ?", "ንቃለ መጠይቕ ኣዳልወኒ"],
};

function ThreadView() {
  const { t } = useTranslation();
  const { threadId } = Route.useParams();
  const [thread, setThread] = useState<Thread | null>(null);
  const [language, setLanguage] = useState<string>("English");
  const [input, setInput] = useState("");

  useEffect(() => {
    const list = loadThreads();
    const t = list.find((x) => x.id === threadId);
    if (t) {
      setThread(t);
      setLanguage(t.language || "English");
    } else {
      setThread({ id: threadId, title: "New conversation", updatedAt: Date.now(), messages: [], language: "English" });
    }
  }, [threadId]);

  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/chat",
      body: { language },
    }),
    [language],
  );

  const { messages, sendMessage, status } = useChat({
    id: threadId,
    messages: thread?.messages ?? [],
    transport,
  });

  // persist
  useEffect(() => {
    if (!thread) return;
    if (status === "streaming" || status === "submitted") return;
    const list = loadThreads();
    const idx = list.findIndex((t) => t.id === threadId);
    const firstUser = messages.find((m) => m.role === "user");
    const title = firstUser ? extractText(firstUser).slice(0, 40) || "New conversation" : "New conversation";
    const next: Thread = { id: threadId, title, updatedAt: Date.now(), messages: messages as UIMessage[], language };
    if (idx >= 0) list[idx] = next; else list.unshift(next);
    saveThreads(list);
  }, [messages, status, threadId, language, thread]);

  function send(text: string) {
    if (!text.trim()) return;
    sendMessage({ text });
    setInput("");
  }

  const isLoading = status === "submitted" || status === "streaming";

  return (
    <div className="flex-1 flex flex-col glass rounded-2xl overflow-hidden min-h-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="text-sm font-medium">{t("chat.title")}</div>
        </div>
        <div className="flex gap-1">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={`text-xs px-2.5 py-1 rounded-full transition ${language === l ? "bg-primary/20 text-foreground" : "text-muted-foreground hover:bg-white/5"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 && (
            <div className="text-center max-w-md mx-auto py-12 space-y-4">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground animate-pulse-glow">
                <Sparkles className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold gradient-text">{t("chat.greeting")}</h2>
              <p className="text-sm text-muted-foreground">{t("chat.ask", { lang: language })}</p>
              <div className="grid gap-2 pt-2">
                {(STARTERS[language] ?? STARTERS.English).map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left text-sm rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-3 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <Message from={m.role} key={m.id}>
              {m.role === "user" ? (
                <MessageContent>{extractText(m)}</MessageContent>
              ) : (
                <div className="prose prose-sm prose-invert max-w-none px-1">
                  <ReactMarkdown>{extractText(m)}</ReactMarkdown>
                </div>
              )}
            </Message>
          ))}
          {status === "submitted" && (
            <div className="px-4 py-2"><Shimmer>Thinking...</Shimmer></div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="p-3 border-t border-white/5">
        <PromptInput
          onSubmit={() => {
            send(input);
          }}
        >
          <PromptInputTextarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chat.message", { lang: language })}
            autoFocus
          />
          <PromptInputFooter className="justify-between">
            <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" disabled>
              <Mic className="h-4 w-4 mr-1" /> {t("chat.voice")}
            </Button>
            <PromptInputSubmit status={status} disabled={isLoading || !input.trim()} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}

function extractText(m: UIMessage): string {
  return (m.parts ?? []).map((p) => (p.type === "text" ? p.text : "")).join("");
}
