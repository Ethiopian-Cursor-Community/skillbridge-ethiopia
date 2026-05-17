import "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";

type ChatRequestBody = { messages?: unknown; language?: string };

const SYSTEM_PROMPTS: Record<string, string> = {
  English:
    "You are SkillBridge AI, a warm, multilingual career coach for Ethiopian graduates. Reply in clear English. Be concise, encouraging and practical. Offer real local guidance for the Ethiopian job market.",
  Amharic:
    "You are SkillBridge AI, a warm career coach for Ethiopian graduates. Reply primarily in Amharic (አማርኛ). Keep technical terms in English when natural. Be concise, encouraging, and practical.",
  "Afaan Oromoo":
    "You are SkillBridge AI, a warm career coach for Ethiopian graduates. Reply primarily in Afaan Oromoo. Keep technical terms in English when natural. Be concise, encouraging, and practical.",
  Tigrigna:
    "You are SkillBridge AI, a warm career coach for Ethiopian graduates. Reply primarily in Tigrigna (ትግርኛ). Keep technical terms in English when natural. Be concise, encouraging, and practical.",
};

function extractText(message: UIMessage): string {
  return (message.parts ?? []).map((part) => (part.type === "text" ? part.text : "")).join("");
}

function buildCursorPrompt(messages: UIMessage[], language: string): string {
  const system = SYSTEM_PROMPTS[language] ?? SYSTEM_PROMPTS.English;
  const conversation = messages
    .map((message) => `${message.role.toUpperCase()}: ${extractText(message)}`)
    .filter((line) => !line.endsWith(": "))
    .join("\n\n");

  return `${system}\n\nContinue this chat and answer the latest user message.\n\n${conversation}`;
}

function cursorChatResponse(messages: UIMessage[], language: string, apiKey: string): Response {
  const stream = createUIMessageStream<UIMessage>({
    originalMessages: messages,
    execute: async ({ writer }) => {
      const textId = crypto.randomUUID();
      writer.write({ type: "start" });
      writer.write({ type: "start-step" });
      writer.write({ type: "text-start", id: textId });

      try {
        if (process.env.CURSOR_ALLOW_INSECURE_TLS === "true") {
          process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
        }

        const { Agent } = await import(/* @vite-ignore */ "@cursor/sdk");
        const result = await Agent.prompt(buildCursorPrompt(messages, language), {
          apiKey,
          model: { id: "composer-2" },
          local: { cwd: process.cwd() },
        });

        writer.write({
          type: "text-delta",
          id: textId,
          delta:
            result.status === "error"
              ? "Cursor agent failed. Please try again."
              : (result.result ?? "I could not generate a response. Please try again."),
        });
      } catch (error) {
        console.error("[Cursor chat]", error);
        writer.write({
          type: "text-delta",
          id: textId,
          delta:
            "The chat route is connected, but the Cursor SDK request failed from this machine. Check the Cursor API key, network access, and certificate settings, then try again.",
        });
      }

      writer.write({ type: "text-end", id: textId });
      writer.write({ type: "finish-step" });
      writer.write({ type: "finish", finishReason: "stop" });
    },
    onError: (error) => (error instanceof Error ? error.message : "Cursor chat failed"),
  });

  return createUIMessageStreamResponse({ stream });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const { messages, language } = (await request.json()) as ChatRequestBody;
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }
        const cursorKey = process.env.CURSOR_API_KEY;
        if (!cursorKey) return new Response("Missing CURSOR_API_KEY", { status: 500 });

        return cursorChatResponse(messages as UIMessage[], language ?? "English", cursorKey);
      },
    },
  },
});
