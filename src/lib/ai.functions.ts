import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const resumeAnalysisSchema = z.object({
  employability_score: z.number().min(0).max(100),
  summary: z.string(),
  strengths: z.array(z.string()).max(6),
  weaknesses: z.array(z.string()).max(6),
  missing_skills: z.array(z.string()).max(8),
  recommended_skills: z.array(z.object({ skill: z.string(), reason: z.string() })).max(6),
  interview_questions: z.array(z.string()).max(6),
  side_income_ideas: z.array(z.string()).max(5),
  career_paths: z.array(z.string()).max(4),
});

const jobAnalysisSchema = z.object({
  fairness_score: z.number().min(0).max(100),
  summary: z.string(),
  exclusionary_requirements: z.array(z.object({ requirement: z.string(), why: z.string() })).max(6),
  unrealistic_requirements: z.array(z.string()).max(6),
  fairer_rewrite: z.string(),
  suggested_team_roles: z.array(z.object({ role: z.string(), reason: z.string() })).max(5),
  inclusive_language_tips: z.array(z.string()).max(6),
});

function parseJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return JSON.parse(fenced ? fenced[1] : trimmed);
}

function limitArray<T>(value: T[], max: number): T[] {
  return value.slice(0, max);
}

function normalizeAnalysisLists(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;

  const data = value as Record<string, unknown>;
  const limits: Record<string, number> = {
    strengths: 6,
    weaknesses: 6,
    missing_skills: 8,
    recommended_skills: 6,
    interview_questions: 6,
    side_income_ideas: 5,
    career_paths: 4,
    exclusionary_requirements: 6,
    unrealistic_requirements: 6,
    suggested_team_roles: 5,
    inclusive_language_tips: 6,
  };

  for (const [key, max] of Object.entries(limits)) {
    if (Array.isArray(data[key])) {
      data[key] = limitArray(data[key], max);
    }
  }

  return data;
}

async function runCursorJson<T>(prompt: string, schema: z.ZodType<T>): Promise<T> {
  const apiKey = process.env.CURSOR_API_KEY;
  if (!apiKey) throw new Error("Missing CURSOR_API_KEY");

  if (process.env.CURSOR_ALLOW_INSECURE_TLS === "true") {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  }

  const { Agent } = await import(/* @vite-ignore */ "@cursor/sdk");
  const result = await Agent.prompt(prompt, {
    apiKey,
    model: { id: "composer-2" },
    local: { cwd: process.cwd() },
  });

  if (result.status === "error" || !result.result) {
    throw new Error("Cursor SDK analysis failed");
  }

  return schema.parse(normalizeAnalysisLists(parseJsonObject(result.result)));
}

export const analyzeResume = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ resumeText: z.string().max(20000).default("") }).parse(input),
  )
  .handler(async ({ data }) => {
    const resumeText = data.resumeText.trim();
    return runCursorJson(
      `You are an expert career coach for Ethiopian graduates entering a competitive job market.
Analyze the resume objectively and produce actionable, realistic insights. If no resume text is provided, produce a helpful starter career profile with general guidance for an Ethiopian graduate and set the score conservatively.

Return valid JSON only with this exact shape:
{
  "employability_score": number,
  "summary": string,
  "strengths": string[],
  "weaknesses": string[],
  "missing_skills": string[],
  "recommended_skills": [{"skill": string, "reason": string}],
  "interview_questions": string[],
  "side_income_ideas": string[],
  "career_paths": string[]
}
Maximum list sizes: strengths 6, weaknesses 6, missing_skills 8, recommended_skills 6, interview_questions 6, side_income_ideas 5, career_paths 4.

RESUME:
${resumeText || "(No resume text provided)"}

Score employability 0-100 based on skills, experience, clarity, and market demand in Ethiopia.
Recommend skills with strong demand in the Ethiopian + remote-work market.
Side-income ideas should be realistic for an Ethiopian graduate.
Be encouraging but honest.`,
      resumeAnalysisSchema,
    );
  });

export const analyzeJob = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({
      jobTitle: z.string().max(200).optional(),
      jobDescription: z.string().min(20).max(20000),
    }).parse(input),
  )
  .handler(async ({ data }) => {
    return runCursorJson(
      `You are an inclusive-hiring expert helping Ethiopian employers write fair job descriptions
that focus on real skills rather than elite credentials.

Return valid JSON only with this exact shape:
{
  "fairness_score": number,
  "summary": string,
  "exclusionary_requirements": [{"requirement": string, "why": string}],
  "unrealistic_requirements": string[],
  "fairer_rewrite": string,
  "suggested_team_roles": [{"role": string, "reason": string}],
  "inclusive_language_tips": string[]
}
Maximum list sizes: exclusionary_requirements 6, unrealistic_requirements 6, suggested_team_roles 5, inclusive_language_tips 6.

JOB TITLE: ${data.jobTitle ?? "(not provided)"}
JOB DESCRIPTION:
${data.jobDescription}

Score the fairness 0-100 (100 = highly inclusive, skill-based, realistic).
Identify exclusionary requirements (e.g. unrelated degree gating, unrealistic years of experience,
gendered language, location/age bias).
Suggest a fairer, rewritten version of the JD that opens it up to more talented graduates.
Suggest other roles the company likely needs to grow.`,
      jobAnalysisSchema,
    );
  });
