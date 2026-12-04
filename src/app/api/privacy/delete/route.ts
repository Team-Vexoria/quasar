import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { withTenant } from "@/lib/db/client";
import { grievances, students } from "@/lib/db/schema";
import { appendAuditLog } from "@/lib/audit/logger";

const GrievanceSchema = z.object({
  subject: z.string().min(3),
  details: z.string().min(5),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const mode = url.searchParams.get("mode");

  if (mode === "grievance") {
    try {
      const body = GrievanceSchema.parse(await req.json());
      const id = crypto.randomUUID();
      await withTenant(session.tenantId, session.role, async (tx) => {
        await tx.insert(grievances).values({
          id,
          tenantId: session.tenantId,
          studentId: session.studentId!,
          subject: body.subject.trim(),
          details: body.details.trim(),
        });

        await appendAuditLog({
          tx,
          tenantId: session.tenantId,
          actorType: "student",
          actorId: session.userId,
          action: "dpdp_grievance_filed",
          subjectType: "grievance",
          subjectId: id,
          purpose: "consent_management",
          payload: { subject: body.subject },
        });
      });
      return NextResponse.json({ ok: true, id });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Could not file grievance" },
        { status: 400 }
      );
    }
  }

  const now = new Date();
  await withTenant(session.tenantId, session.role, async (tx) => {
    await tx
      .update(students)
      .set({ softDeletedAt: now, shareWithRecruiters: false, updatedAt: now })
      .where(eq(students.id, session.studentId!));

    await appendAuditLog({
      tx,
      tenantId: session.tenantId,
      actorType: "student",
      actorId: session.userId,
      action: "account_soft_deleted",
      subjectType: "student",
      subjectId: session.studentId!,
      purpose: "consent_management",
      payload: { purgeAfterDays: 30 },
    });
  });

  return NextResponse.json({
    ok: true,
    message: "Your account is marked for deletion and will be purged after 30 days.",
  });
}
