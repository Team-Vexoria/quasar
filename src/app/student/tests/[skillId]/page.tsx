import { notFound, redirect } from "next/navigation";
import { requireWorkspaceSession } from "@/lib/auth/current-user";
import { SKILL_BY_ID } from "@/lib/proof/taxonomy";
import { SkillTestClient } from "./SkillTestClient";

export const dynamic = "force-dynamic";

export default async function SkillTestPage({
  params,
}: {
  params: Promise<{ skillId: string }>;
}) {
  const { session } = await requireWorkspaceSession();
  if (!session.studentId) redirect("/login");

  const { skillId } = await params;
  const skill = SKILL_BY_ID.get(skillId);
  if (!skill) notFound();

  return <SkillTestClient skillId={skill.id} skillName={skill.name} />;
}
