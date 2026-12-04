import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireWorkspaceSession } from "@/lib/auth/current-user";
import { withTenant } from "@/lib/db/client";
import { evidence, studentSkills } from "@/lib/db/schema";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import { buildWhatWouldRaise } from "@/lib/proof/explain";
import type { ContributionRecord, SkillState } from "@/lib/proof/engine";
import { ProofBoardClient, type ProofRowItem } from "./ProofBoardClient";

export const dynamic = "force-dynamic";

export default async function StudentProofPage() {
  const { session } = await requireWorkspaceSession();
  if (!session.studentId) {
    redirect("/login");
  }

  const rows = await withTenant(session.tenantId, session.role, async (tx) => {
    const skRows = await tx
      .select()
      .from(studentSkills)
      .where(eq(studentSkills.studentId, session.studentId!));

    const evRows = await tx
      .select()
      .from(evidence)
      .where(eq(evidence.studentId, session.studentId!));

    return { skRows, evRows };
  });

  const urlMap: Record<string, string | null> = {};
  for (const ev of rows.evRows) {
    urlMap[ev.id] = ev.sourceUrl;
  }

  const stateRank: Record<SkillState, number> = {
    verified: 0,
    evidence_linked: 1,
    observed: 2,
    claimed: 3,
    expired: 4,
  };

  const rawItems: Array<ProofRowItem | null> = rows.skRows.map((row) => {
    const sk = SKILL_BY_ID.get(row.skillId);
    if (!sk) return null;
    const state = row.state as SkillState;
    const contributions = (row.contributions ?? []) as ContributionRecord[];
    const raise = buildWhatWouldRaise(sk, {
      state,
      confidence: row.confidence,
      contributions,
      verifiedAt: row.verifiedAt,
      expiresAt: row.expiresAt,
    });

    return {
      skillId: sk.id,
      skillName: sk.name,
      group: sk.group,
      kind: sk.kind,
      state,
      confidence: row.confidence,
      explanation: row.explanation,
      contributions,
      expiresAt: row.expiresAt ? new Date(row.expiresAt).toISOString() : null,
      hiddenFromRecruiters: row.hiddenFromRecruiters,
      whatWouldRaise: { label: raise.label, href: raise.href },
      sourceUrls: urlMap,
    };
  });

  const items: ProofRowItem[] = rawItems
    .filter((x): x is ProofRowItem => x !== null)
    .sort((a, b) => stateRank[a.state] - stateRank[b.state] || b.confidence - a.confidence);

  return <ProofBoardClient initialItems={items} />;
}
