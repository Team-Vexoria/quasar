import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getSession, type SessionPayload } from "./session";
import { getSystemDb, withTenant } from "@/lib/db/client";
import { students, tenants } from "@/lib/db/schema";
import { ensureSeeded } from "@/lib/db/seed/data";

export async function requireWorkspaceSession(): Promise<{
  session: SessionPayload;
  collegeName: string;
}> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  await ensureSeeded();
  const db = await getSystemDb();
  const [tenant] = await db.select().from(tenants).where(eq(tenants.id, session.tenantId)).limit(1);
  return {
    session,
    collegeName: tenant?.name ?? "Harbour Institute of Technology, Mumbai",
  };
}

export async function getStudentForSession(session: SessionPayload) {
  if (!session.studentId) return null;
  return withTenant(session.tenantId, session.role, async (tx) => {
    const [st] = await tx
      .select()
      .from(students)
      .where(eq(students.id, session.studentId!))
      .limit(1);
    return st ?? null;
  });
}
