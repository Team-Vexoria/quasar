import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getSystemDb, withTenant } from "@/lib/db/client";
import { students, users } from "@/lib/db/schema";
import { ensureSeeded, SEED_IDS } from "@/lib/db/seed/data";
import { hashPassword, setSessionCookie } from "@/lib/auth/session";
import { appendAuditLog } from "@/lib/audit/logger";

const SignupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(4),
  branch: z.string().default("CSE"),
  dob: z.string().default("2005-05-12"),
});

export async function POST(req: Request) {
  try {
    const body = SignupSchema.parse(await req.json());
    await ensureSeeded();
    const db = await getSystemDb();

    const email = body.email.trim().toLowerCase();
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      return NextResponse.json({ error: "An account with this college email already exists." }, { status: 409 });
    }

    const userId = crypto.randomUUID();
    const studentId = crypto.randomUUID();
    const tenantId = SEED_IDS.tenantA;

    await withTenant(tenantId, "student", async (tx) => {
      await tx.insert(users).values({
        id: userId,
        tenantId,
        role: "student",
        name: body.name.trim(),
        email,
        passwordHash: hashPassword(body.password),
        department: body.branch,
      });

      await tx.insert(students).values({
        id: studentId,
        tenantId,
        userId,
        rollNo: `HIT23NEW${Math.floor(100 + Math.random() * 899)}`,
        branch: body.branch,
        batch: 2027,
        cgpa: 7.5,
        activeBacklogs: 0,
        gender: "Male",
        category: "General",
        collegeTier: "Tier-2",
        targetRole: "Backend Developer",
        shareWithRecruiters: false,
        dob: body.dob,
      });

      await appendAuditLog({
        tx,
        tenantId,
        actorType: "student",
        actorId: userId,
        action: "student_signed_up",
        subjectType: "student",
        subjectId: studentId,
        purpose: "consent_management",
        payload: { branch: body.branch },
      });
    });

    await setSessionCookie({
      userId,
      tenantId,
      role: "student",
      name: body.name.trim(),
      email,
      studentId,
    });

    return NextResponse.json({ ok: true, redirectTo: "/consent" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Signup failed" },
      { status: 400 }
    );
  }
}
