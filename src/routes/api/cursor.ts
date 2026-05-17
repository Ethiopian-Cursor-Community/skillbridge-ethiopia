import "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/cursor")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const apiKey = process.env.CURSOR_API_KEY;
        if (!apiKey) {
          return Response.json({ error: "Missing CURSOR_API_KEY" }, { status: 500 });
        }

        const { prompt } = (await request.json()) as { prompt?: unknown };
        if (typeof prompt !== "string" || prompt.trim().length === 0) {
          return Response.json({ error: "Prompt is required" }, { status: 400 });
        }

        const repoUrl = process.env.CURSOR_REPO_URL;
        const startingRef = process.env.CURSOR_REPO_REF;
        const options = repoUrl
          ? {
              apiKey,
              cloud: {
                repos: [
                  {
                    url: repoUrl,
                    ...(startingRef ? { startingRef } : {}),
                  },
                ],
                skipReviewerRequest: true,
              },
            }
          : {
              apiKey,
              model: { id: "composer-2" },
              local: { cwd: process.cwd() },
            };

        try {
          if (process.env.CURSOR_ALLOW_INSECURE_TLS === "true") {
            process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
          }

          const { Agent } = await import(/* @vite-ignore */ "@cursor/sdk");
          const result = await Agent.prompt(prompt, options);

          if (result.status === "error") {
            return Response.json(
              {
                error: "Cursor agent failed",
                runId: result.id,
              },
              { status: 500 },
            );
          }

          return Response.json({
            status: result.status,
            runId: result.id,
            result: result.result ?? "",
            git: result.git,
          });
        } catch (error) {
          if (error && typeof error === "object" && "message" in error) {
            const cursorError = error as { message: string; isRetryable?: boolean };
            return Response.json(
              {
                error: cursorError.message,
                retryable: cursorError.isRetryable ?? false,
              },
              { status: 500 },
            );
          }

          throw error;
        }
      },
    },
  },
});
