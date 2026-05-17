import { createFileRoute, Outlet, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, MessageSquare, Trash2, Languages } from "lucide-react";
import { nanoid } from "nanoid";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import type { UIMessage } from "ai";

export const Route = createFileRoute("/chat")({
  component: ChatLayout,
  head: () => ({ meta: [{ title: "AI Chat — SkillBridge Ethiopia" }] }),
});

export type Thread = { id: string; title: string; updatedAt: number; messages: UIMessage[]; language: string };
const STORAGE_KEY = "skillbridge.threads";

export function loadThreads(): Thread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Thread[]) : [];
  } catch { return []; }
}
export function saveThreads(t: Thread[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(t));
}
export function createThread(): Thread {
  return { id: nanoid(10), title: "New conversation", updatedAt: Date.now(), messages: [], language: "English" };
}

function ChatLayout() {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { threadId?: string };
  const [threads, setThreads] = useState<Thread[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let list = loadThreads();
    if (list.length === 0) {
      const t = createThread();
      list = [t];
      saveThreads(list);
    }
    setThreads(list);
    if (!params.threadId) {
      navigate({ to: "/chat/$threadId", params: { threadId: list[0].id }, replace: true });
    }
  }, []);

  function newThread() {
    const t = createThread();
    const next = [t, ...threads];
    setThreads(next);
    saveThreads(next);
    navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
  }

  function deleteThread(id: string) {
    const next = threads.filter((t) => t.id !== id);
    const final = next.length ? next : [createThread()];
    setThreads(final);
    saveThreads(final);
    if (params.threadId === id) {
      navigate({ to: "/chat/$threadId", params: { threadId: final[0].id }, replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-6 pb-6 grid gap-4 md:grid-cols-[260px_1fr] min-h-0">
        <aside className="glass rounded-2xl p-3 flex flex-col gap-3 max-h-[80vh]">
          <Button onClick={newThread} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
            <Plus className="h-4 w-4 mr-2" /> New chat
          </Button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground px-2">
            <Languages className="h-3 w-3" /> 4 languages supported
          </div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {threads.map((t) => (
              <div key={t.id} className={`group flex items-center gap-1 rounded-lg px-2 py-1 ${params.threadId === t.id ? "bg-white/10" : "hover:bg-white/5"}`}>
                <Link
                  to="/chat/$threadId"
                  params={{ threadId: t.id }}
                  className="flex-1 flex items-center gap-2 text-sm py-1.5 truncate"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate">{t.title}</span>
                </Link>
                <button
                  onClick={() => deleteThread(t.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                  aria-label="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </aside>
        <div className="min-h-0 flex flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
