import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getSystemDb, withTenant } from "@/lib/db/client";
import { students, users } from "@/lib/db/schema";
import { ensureSeeded } from "@/lib/db/seed/data";
import { setSessionCookie, verifyPassword } from "@/lib/auth/session";
import { appendAuditLog } from "@/lib/audit/logger";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = LoginSchema.parse(await req.json());
    await ensureSeeded();
    const db = await getSystemDb();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, body.email.trim().toLowerCase()))
      .limit(1);

    if (!user || !verifyPassword(body.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email or password did not match." },
        { status: 401 }
      );
    }

    let studentId: string | undefined;
    if (user.role === "student") {
      const [st] = await db.select().from(students).where(eq(students.userId, user.id)).limit(1);
      studentId = st?.id;
    }

    await setSessionCookie({
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
      name: user.name,
      email: user.email,
      studentId,
    });

    await withTenant(user.tenantId, user.role, async (tx) => {
      await appendAuditLog({
        tx,
        tenantId: user.tenantId,
        actorType: user.role === "student" ? "student" : user.role === "recruiter" ? "recruiter" : "officer",
        actorId: user.id,
        action: "user_logged_in",
        subjectType: "user",
        subjectId: user.id,
        purpose: "governance_audit",
        payload: { role: user.role },
      });
    });

    return NextResponse.json({ ok: true, role: user.role });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign in failed" },
      { status: 400 }
    );
  }
}
