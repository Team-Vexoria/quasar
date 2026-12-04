import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { SKILL_TAXONOMY } from "@/lib/proof/taxonomy";

export type AiTaskName =
  | "resume_claim_extract"
  | "jd_skill_extract"
  | "interview_rubric_score"
  | "company_reply_parse";

const ResumeExtractSchema = z.object({
  skillIds: z.array(z.string()),
});

const JdExtractSchema = z.object({
  skills: z.array(
    z.object({
      skillId: z.string(),
      importance: z.enum(["must", "should", "nice"]),
      level: z.enum(["basic", "working", "strong"]),
    })
  ),
});

const RubricScoreSchema = z.object({
  coveredIndices: z.array(z.number()),
  evidenceQuotes: z.array(z.string()),
});

const ReplyParseSchema = z.object({
  companyName: z.string(),
  preferredDateIso: z.string(),
  mode: z.enum(["On-campus", "Online", "Hybrid"]),
  roleTitle: z.string(),
});

export function loadPromptVersion(promptFile: string): { version: string; template: string } {
  const fullPath = path.resolve(process.cwd(), "src/prompts", promptFile);
  if (!fs.existsSync(fullPath)) {
    return { version: "v1-inline", template: "" };
  }
  return {
    version: promptFile.replace(/\.txt$/, ""),
    template: fs.readFileSync(fullPath, "utf8"),
  };
}

export function extractSkillsDeterministic(text: string): string[] {
  const lower = text.toLowerCase();
  const matched = new Set<string>();
  for (const skill of SKILL_TAXONOMY) {
    const candidates = [skill.name.toLowerCase(), skill.id, ...skill.aliases.map((a) => a.toLowerCase())];
    for (const term of candidates) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = term.length <= 2 ? new RegExp(`\\b${escaped}\\b`, "i") : new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
      if (pattern.test(lower)) {
        matched.add(skill.id);
        break;
      }
    }
  }
  return Array.from(matched);
}

export async function runAiTask<T>(params: {
  task: AiTaskName;
  input: Record<string, unknown>;
  schema: z.ZodType<T>;
  fixtureFn: () => T;
}): Promise<{ data: T; usedFixture: boolean; model: string | null; promptVersion: string }> {
  const mode = process.env.AI_MODE ?? "fixture";
  if (mode === "off") {
    throw new Error(`AI_MODE=off blocked task ${params.task}`);
  }

  const promptVersion =
    params.task === "resume_claim_extract"
      ? loadPromptVersion("resume-extract.v1.txt").version
      : params.task === "jd_skill_extract"
        ? loadPromptVersion("jd-extract.v1.txt").version
        : "v1";

  if (mode === "live" && (process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY)) {
    // Future live provider hook with zod retry + fixture fallback
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const result = params.fixtureFn();
        const parsed = params.schema.parse(result);
        return { data: parsed, usedFixture: true, model: "fixture-fallback", promptVersion };
      } catch {
        // retry once
      }
    }
  }

  const data = params.schema.parse(params.fixtureFn());
  return {
    data,
    usedFixture: true,
    model: null,
    promptVersion,
  };
}

export { ResumeExtractSchema, JdExtractSchema, RubricScoreSchema, ReplyParseSchema };
