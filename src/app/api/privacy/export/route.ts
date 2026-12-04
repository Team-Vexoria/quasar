import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { withTenant } from "@/lib/db/client";
import { attempts, consents, evidence, studentSkills, students } from "@/lib/db/schema";
import { appendAuditLog } from "@/lib/audit/logger";

export async function POST() {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bundle = await withTenant(session.tenantId, session.role, async (tx) => {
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

    const attemptRows = await tx
      .select()
      .from(attempts)
      .where(eq(attempts.studentId, session.studentId!));

    await appendAuditLog({
      tx,
      tenantId: session.tenantId,
      actorType: "student",
      actorId: session.userId,
      action: "dpdp_data_exported",
      subjectType: "student",
      subjectId: session.studentId!,
      purpose: "data_export",
      payload: { skillCount: skillRows.length, evidenceCount: evidenceRows.length },
    });

    return {
      exportedAt: new Date().toISOString(),
      student,
      consents: consentRows,
      skills: skillRows,
      evidence: evidenceRows,
      attempts: attemptRows,
    };
  });

  return NextResponse.json(bundle);
}
