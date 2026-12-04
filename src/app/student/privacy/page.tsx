import { redirect } from "next/navigation";
import { and, desc, eq, isNull } from "drizzle-orm";
import { requireWorkspaceSession } from "@/lib/auth/current-user";
import { withTenant } from "@/lib/db/client";
import { auditLog, consents, evidence, studentSkills } from "@/lib/db/schema";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import { BRAND } from "@/lib/config/brand";
import { PrivacyClient } from "./PrivacyClient";

export const dynamic = "force-dynamic";

const ALL_PURPOSES = [
  "profile_building",
  "github_reading",
  "leetcode_reading",
  "recruiter_sharing",
  "mock_analytics",
];

export default async function StudentPrivacyPage() {
  const { session } = await requireWorkspaceSession();
  if (!session.studentId) redirect("/login");

  const data = await withTenant(session.tenantId, session.role, async (tx) => {
    const consentRows = await tx
      .select()
      .from(consents)
      .where(and(eq(consents.studentId, session.studentId!), isNull(consents.revokedAt)));

    const ghRows = await tx
      .select()
      .from(evidence)
      .where(and(eq(evidence.studentId, session.studentId!), eq(evidence.type, "github")));

    const skillRows = await tx
      .select()
      .from(studentSkills)
      .where(eq(studentSkills.studentId, session.studentId!));

    const logRows = await tx
      .select()
      .from(auditLog)
      .where(eq(auditLog.subjectId, session.studentId!))
      .orderBy(desc(auditLog.seq))
      .limit(8);

    return { consentRows, ghRows, skillRows, logRows };
  });

  const activeSet = new Set(data.consentRows.map((c) => c.purpose));
  const consentItems = ALL_PURPOSES.map((p) => ({
    purpose: p,
    granted: activeSet.has(p),
    noticeVersion: BRAND.noticeVersion,
  }));

  const githubItems = data.ghRows.map((e) => ({
    id: e.id,
    skillId: e.skillId,
    label: `${SKILL_BY_ID.get(e.skillId)?.name ?? e.skillId} (${e.baseConfidence.toFixed(2)})`,
  }));

  const scoreItems = data.skillRows
    .filter((s) => s.confidence > 0)
    .map((s) => ({
      skillId: s.skillId,
      title: SKILL_BY_ID.get(s.skillId)?.name ?? s.skillId,
      scoreText: `${s.state} · ${s.confidence.toFixed(2)}`,
    }));

  const viewers = data.logRows.map((l) => ({
    actorId: l.actorId,
    action: l.action.replaceAll("_", " "),
    date: new Date(l.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
  }));

  return (
    <PrivacyClient
      consents={consentItems}
      githubItems={githubItems}
      scoreItems={scoreItems}
      viewers={viewers}
    />
  );
}
