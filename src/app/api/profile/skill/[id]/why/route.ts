import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { withTenant } from "@/lib/db/client";
import { evidence, studentSkills } from "@/lib/db/schema";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import type { ContributionRecord, SkillState } from "@/lib/proof/engine";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || !session.studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: skillId } = await context.params;
  const skill = SKILL_BY_ID.get(skillId);
  if (!skill) {
    return NextResponse.json({ error: "Unknown skill" }, { status: 404 });
  }

  const data = await withTenant(session.tenantId, session.role, async (tx) => {
    const [row] = await tx
      .select()
      .from(studentSkills)
      .where(and(eq(studentSkills.studentId, session.studentId!), eq(studentSkills.skillId, skillId)))
      .limit(1);

    const evRows = await tx
      .select()
      .from(evidence)
      .where(and(eq(evidence.studentId, session.studentId!), eq(evidence.skillId, skillId)));

    const sourceUrls: Record<string, string | null> = {};
    for (const ev of evRows) {
      sourceUrls[ev.id] = ev.sourceUrl;
    }

    const contributions = (row?.contributions ?? []) as ContributionRecord[];
    return {
      title: skill.name,
      state: (row?.state ?? "claimed") as SkillState,
      confidence: row?.confidence ?? 0,
      explanation: row?.explanation || `${skill.name} is Claimed with no attached evidence yet.`,
      factors: [
        { label: "Taxonomy group", value: skill.group },
        { label: "Verification path", value: skill.kind },
        { label: "Evidence items", value: String(evRows.length) },
        { label: "Combined confidence", value: (row?.confidence ?? 0).toFixed(2) },
      ],
      contributions,
      sourceUrls,
    };
  });

  return NextResponse.json(data);
}
