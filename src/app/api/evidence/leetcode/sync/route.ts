import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { withTenant } from "@/lib/db/client";
import { evidence, studentSkills, students } from "@/lib/db/schema";
import { syncLeetCodeProfile } from "@/lib/adapters/leetcode";
import { recomputeSkillState } from "@/lib/proof/recompute";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import { appendAuditLog } from "@/lib/audit/logger";

const LeetCodeSchema = z.object({
  username: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Sign in as a student first." }, { status: 401 });
  }

  try {
    const body = LeetCodeSchema.parse(await req.json());
    const lc = await syncLeetCodeProfile(body.username);

    const changes = await withTenant(session.tenantId, session.role, async (tx) => {
      const studentId = session.studentId!;
      const now = new Date();

      await tx
        .update(students)
        .set({ leetcodeUsername: lc.username, updatedAt: now })
        .where(eq(students.id, studentId));

      await tx
        .delete(evidence)
        .where(and(eq(evidence.studentId, studentId), eq(evidence.type, "leetcode")));

      const skillChanges: Array<{
        skillId: string;
        skillName: string;
        beforeState: string;
        afterState: string;
        confidence: number;
      }> = [];

      for (const sig of lc.signals) {
        const skill = SKILL_BY_ID.get(sig.skillId);
        if (!skill) continue;

        const [prev] = await tx
          .select()
          .from(studentSkills)
          .where(and(eq(studentSkills.studentId, studentId), eq(studentSkills.skillId, sig.skillId)))
          .limit(1);

        await tx.insert(evidence).values({
          id: crypto.randomUUID(),
          tenantId: session.tenantId,
          studentId,
          skillId: sig.skillId,
          type: "leetcode",
          sourceUrl: `https://leetcode.com/u/${lc.username}/`,
          capturedAt: now,
          strength: sig.strength,
          baseConfidence: sig.baseConfidence,
          summary: sig.summary,
        });

        const updated = await recomputeSkillState({
          tx,
          tenantId: session.tenantId,
          studentId,
          skillId: sig.skillId,
          actorType: "agent",
          actorId: "ingestion-agent",
          source: "leetcode",
        });

        skillChanges.push({
          skillId: sig.skillId,
          skillName: skill.name,
          beforeState: prev?.state ?? "missing",
          afterState: updated.state,
          confidence: updated.confidence,
        });
      }

      await appendAuditLog({
        tx,
        tenantId: session.tenantId,
        actorType: "student",
        actorId: session.userId,
        action: "leetcode_evidence_synced",
        subjectType: "student",
        subjectId: studentId,
        purpose: "leetcode_reading",
        payload: { username: lc.username, totalSolved: lc.totalSolved, usedFixture: lc.usedFixture },
      });

      return skillChanges;
    });

    return NextResponse.json({
      ok: true,
      ...lc,
      changes,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "LeetCode sync failed" },
      { status: 400 }
    );
  }
}
