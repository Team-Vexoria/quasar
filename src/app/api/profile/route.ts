import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { withTenant } from "@/lib/db/client";
import { consents, evidence, studentSkills, students } from "@/lib/db/schema";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import { recomputeSkillState } from "@/lib/proof/recompute";
import { appendAuditLog } from "@/lib/audit/logger";

const ProfileActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_skill"),
    skillId: z.string(),
  }),
  z.object({
    action: z.literal("toggle_hidden"),
    skillId: z.string(),
    hidden: z.boolean(),
  }),
]);

export async function GET() {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Sign in as a student first." }, { status: 401 });
  }

  const data = await withTenant(session.tenantId, session.role, async (tx) => {
    const [student] = await tx
      .select()
      .from(students)
      .where(eq(students.id, session.studentId!))
      .limit(1);

    const skillRows = await tx
      .select()
      .from(studentSkills)
      .where(eq(studentSkills.studentId, session.studentId!));

    const evidenceRows = await tx
      .select()
      .from(evidence)
      .where(eq(evidence.studentId, session.studentId!));

    const consentRows = await tx
      .select()
      .from(consents)
      .where(eq(consents.studentId, session.studentId!));

    return { student, skillRows, evidenceRows, consentRows };
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Sign in as a student first." }, { status: 401 });
  }

  try {
    const body = ProfileActionSchema.parse(await req.json());
    if (!SKILL_BY_ID.has(body.skillId)) {
      return NextResponse.json({ error: "Unknown skill." }, { status: 400 });
    }

    const res = await withTenant(session.tenantId, session.role, async (tx) => {
      if (body.action === "add_skill") {
        const result = await recomputeSkillState({
          tx,
          tenantId: session.tenantId,
          studentId: session.studentId!,
          skillId: body.skillId,
          actorType: "student",
          actorId: session.userId,
          source: "manual",
        });
        return result;
      } else {
        await tx
          .update(studentSkills)
          .set({ hiddenFromRecruiters: body.hidden, updatedAt: new Date() })
          .where(
            and(
              eq(studentSkills.studentId, session.studentId!),
              eq(studentSkills.skillId, body.skillId)
            )
          );

        await appendAuditLog({
          tx,
          tenantId: session.tenantId,
          actorType: "student",
          actorId: session.userId,
          action: body.hidden ? "skill_hidden_from_recruiters" : "skill_visible_to_recruiters",
          subjectType: "student_skill",
          subjectId: `${session.studentId}:${body.skillId}`,
          purpose: "profile_building",
          payload: { hidden: body.hidden },
        });
        return { hidden: body.hidden };
      }
    });

    return NextResponse.json({ ok: true, result: res });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update profile" },
      { status: 400 }
    );
  }
}
