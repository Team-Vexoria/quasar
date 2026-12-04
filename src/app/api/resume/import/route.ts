import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { withTenant } from "@/lib/db/client";
import { studentSkills } from "@/lib/db/schema";
import { extractSkillsDeterministic, ResumeExtractSchema, runAiTask } from "@/lib/adapters/ai";
import { recomputeSkillState } from "@/lib/proof/recompute";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import { appendAuditLog } from "@/lib/audit/logger";

const ImportSchema = z.object({
  text: z.string().min(10),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Sign in as a student first." }, { status: 401 });
  }

  try {
    const body = ImportSchema.parse(await req.json());
    const aiOut = await runAiTask({
      task: "resume_claim_extract",
      input: { text: body.text },
      schema: ResumeExtractSchema,
      fixtureFn: () => ({ skillIds: extractSkillsDeterministic(body.text) }),
    });

    const summary = await withTenant(session.tenantId, session.role, async (tx) => {
      const studentId = session.studentId!;
      const existing = await tx
        .select()
        .from(studentSkills)
        .where(eq(studentSkills.studentId, studentId));

      const existingMap = new Map(existing.map((r) => [r.skillId, r]));
      const results: Array<{
        skillId: string;
        skillName: string;
        state: string;
      }> = [];

      for (const skillId of aiOut.data.skillIds) {
        const sk = SKILL_BY_ID.get(skillId);
        if (!sk) continue;

        if (!existingMap.has(skillId)) {
          const recomputed = await recomputeSkillState({
            tx,
            tenantId: session.tenantId,
            studentId,
            skillId,
            actorType: "student",
            actorId: session.userId,
            source: "resume_import",
          });
          results.push({ skillId, skillName: sk.name, state: recomputed.state });
        } else {
          results.push({ skillId, skillName: sk.name, state: existingMap.get(skillId)!.state });
        }
      }

      const verified = results.filter((r) => r.state === "verified").length;
      const partial = results.filter((r) => r.state === "evidence_linked" || r.state === "observed").length;
      const claimed = results.filter((r) => r.state === "claimed" || r.state === "expired").length;

      await appendAuditLog({
        tx,
        tenantId: session.tenantId,
        actorType: "student",
        actorId: session.userId,
        action: "resume_claims_imported",
        subjectType: "student",
        subjectId: studentId,
        purpose: "profile_building",
        payload: { total: results.length, verified, partial, claimed, promptVersion: aiOut.promptVersion },
      });

      return {
        total: results.length,
        verified,
        partial,
        claimed,
        items: results,
      };
    });

    return NextResponse.json({
      ok: true,
      usedFixture: aiOut.usedFixture,
      ...summary,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not import resume claims" },
      { status: 400 }
    );
  }
}
