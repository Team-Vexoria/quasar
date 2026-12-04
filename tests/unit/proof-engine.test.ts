import { describe, expect, it } from "vitest";
import { computeRecencyFactor, computeSkillState } from "@/lib/proof/engine";
import { scoreToAssessmentConfidence } from "@/lib/proof/config";
import { SKILL_BY_ID, SKILL_TAXONOMY } from "@/lib/proof/taxonomy";
import { buildSkillExplanation } from "@/lib/proof/explain";

const asOf = new Date("2026-12-04T12:00:00Z");

function daysAgo(days: number): Date {
  return new Date(asOf.getTime() - days * 24 * 60 * 60 * 1000);
}

describe("Skill Proof Engine", () => {
  it("seeds 55 skills in the taxonomy", () => {
    expect(SKILL_TAXONOMY.length).toBe(55);
    expect(SKILL_BY_ID.get("sql")?.kind).toBe("both");
    expect(SKILL_BY_ID.get("python")?.kind).toBe("practical");
    expect(SKILL_BY_ID.get("dbms")?.kind).toBe("theoretical");
  });

  it("returns claimed with 0 confidence when there is no evidence", () => {
    const skill = SKILL_BY_ID.get("sql")!;
    const res = computeSkillState({ skill, evidence: [], asOf });
    expect(res.state).toBe("claimed");
    expect(res.confidence).toBe(0);
    expect(res.verifiedAt).toBeNull();
  });

  it("returns observed when there is one weak item below 0.30", () => {
    const skill = SKILL_BY_ID.get("python")!;
    const res = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-1",
          type: "certificate",
          strength: "weak",
          baseConfidence: 0.20,
          capturedAt: daysAgo(10),
          summary: { title: "Intro Python" },
        },
      ],
      asOf,
    });
    expect(res.state).toBe("observed");
    expect(res.confidence).toBe(0.20);
  });

  it("returns verified when there is one strong recent item >= 0.70", () => {
    const skill = SKILL_BY_ID.get("python")!;
    const res = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-1",
          type: "github",
          strength: "strong",
          baseConfidence: 0.74,
          capturedAt: daysAgo(12),
          summary: { repoCount: 5 },
        },
      ],
      asOf,
    });
    expect(res.state).toBe("verified");
    expect(res.confidence).toBe(0.74);
    expect(res.verifiedAt).not.toBeNull();
    expect(res.expiresAt).not.toBeNull();
  });

  it("combines two mixed items using noisy-OR without exceeding 0.99", () => {
    const skill = SKILL_BY_ID.get("sql")!;
    const res = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-cert",
          type: "certificate",
          strength: "strong",
          baseConfidence: 0.50,
          capturedAt: daysAgo(20),
          summary: { title: "SQL Foundations" },
        },
        {
          id: "ev-lab",
          type: "lab",
          strength: "weak",
          baseConfidence: 0.40,
          capturedAt: daysAgo(20),
          summary: { title: "DBMS Lab" },
        },
      ],
      asOf,
    });
    // 1 - (1 - 0.5) * (1 - 0.4) = 0.70
    expect(res.confidence).toBe(0.70);
    expect(res.state).toBe("verified");
  });

  it("handles expiry boundary at exactly 12 months (365 days valid vs 366 days stale)", () => {
    const skill = SKILL_BY_ID.get("python")!;
    expect(computeRecencyFactor(daysAgo(182), asOf, 365)).toBe(1);
    expect(computeRecencyFactor(daysAgo(365), asOf, 365)).toBe(0.5);
    expect(computeRecencyFactor(daysAgo(366), asOf, 365)).toBe(0);

    const atLimit = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-limit",
          type: "assessment",
          strength: "strong",
          baseConfidence: 0.90,
          capturedAt: daysAgo(365),
          summary: { scorePercent: 90 },
        },
      ],
      asOf,
    });
    // 0.90 * 0.5 = 0.45 -> evidence_linked
    expect(atLimit.confidence).toBe(0.45);
    expect(atLimit.state).toBe("evidence_linked");

    const pastLimit = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-stale",
          type: "assessment",
          strength: "strong",
          baseConfidence: 0.90,
          capturedAt: daysAgo(366),
          summary: { scorePercent: 90 },
        },
      ],
      asOf,
    });
    expect(pastLimit.confidence).toBe(0);
    expect(pastLimit.state).toBe("expired");
  });

  it("maps test scores at 49, 50, 69, 70, 84, 85 accurately", () => {
    expect(scoreToAssessmentConfidence(49)).toBe(0);
    expect(scoreToAssessmentConfidence(50)).toBe(0.45);
    expect(scoreToAssessmentConfidence(69)).toBe(0.45);
    expect(scoreToAssessmentConfidence(70)).toBe(0.75);
    expect(scoreToAssessmentConfidence(84)).toBe(0.75);
    expect(scoreToAssessmentConfidence(85)).toBe(0.90);

    const skill = SKILL_BY_ID.get("sql")!;
    const failRes = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-49",
          type: "assessment",
          strength: "strong",
          baseConfidence: scoreToAssessmentConfidence(49),
          capturedAt: daysAgo(1),
          summary: { scorePercent: 49 },
        },
      ],
      asOf,
    });
    expect(failRes.state).toBe("claimed");

    const passRes = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-80",
          type: "assessment",
          strength: "strong",
          baseConfidence: scoreToAssessmentConfidence(80),
          capturedAt: daysAgo(1),
          summary: { scorePercent: 80 },
        },
      ],
      asOf,
    });
    expect(passRes.state).toBe("verified");
    expect(passRes.confidence).toBe(0.75);
  });

  it("downgrades skill on consent withdrawal when GitHub evidence is removed and keeps retained items", () => {
    const skill = SKILL_BY_ID.get("python")!;
    const before = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-gh",
          type: "github",
          strength: "strong",
          baseConfidence: 0.72,
          capturedAt: daysAgo(5),
          summary: { repoCount: 5 },
        },
        {
          id: "ev-cert",
          type: "certificate",
          strength: "weak",
          baseConfidence: 0.20,
          capturedAt: daysAgo(5),
          summary: { title: "Python Workshop" },
        },
      ],
      asOf,
    });
    expect(before.state).toBe("verified");

    // Withdraw GitHub consent -> GitHub item removed, weak cert retained
    const after = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-cert",
          type: "certificate",
          strength: "weak",
          baseConfidence: 0.20,
          capturedAt: daysAgo(5),
          summary: { title: "Python Workshop" },
        },
      ],
      asOf,
    });
    expect(after.state).toBe("observed");
    expect(after.confidence).toBe(0.20);
  });

  it("promotes skill on retake with a better score and generates plain explanation", () => {
    const skill = SKILL_BY_ID.get("dbms")!;
    const first = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-t1",
          type: "assessment",
          strength: "strong",
          baseConfidence: scoreToAssessmentConfidence(60),
          capturedAt: daysAgo(8),
          summary: { scorePercent: 60 },
        },
      ],
      asOf,
    });
    expect(first.state).toBe("evidence_linked");

    const retake = computeSkillState({
      skill,
      evidence: [
        {
          id: "ev-t1",
          type: "assessment",
          strength: "strong",
          baseConfidence: scoreToAssessmentConfidence(60),
          capturedAt: daysAgo(8),
          summary: { scorePercent: 60 },
        },
        {
          id: "ev-t2",
          type: "assessment",
          strength: "strong",
          baseConfidence: scoreToAssessmentConfidence(85),
          capturedAt: daysAgo(0),
          summary: { scorePercent: 85 },
        },
      ],
      asOf,
    });
    expect(retake.state).toBe("verified");
    expect(retake.confidence).toBeGreaterThanOrEqual(0.9);
    const explanation = buildSkillExplanation(skill, retake);
    expect(explanation).toContain("DBMS is Verified");
    expect(explanation).toContain("Re-verify by");
  });
});
