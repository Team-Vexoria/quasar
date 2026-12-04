import { LEETCODE_FIXTURES, type LeetCodeFixtureProfile } from "@/fixtures/leetcode/profiles";
import { PROOF_CONFIG } from "@/lib/proof/config";

export interface LeetCodeSkillSignal {
  skillId: string;
  baseConfidence: number;
  strength: "strong" | "weak";
  summary: Record<string, unknown>;
}

export interface LeetCodeSyncResult {
  username: string;
  usedFixture: boolean;
  note?: string;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalSolved: number;
  topTags: Array<{ tag: string; count: number }>;
  signals: LeetCodeSkillSignal[];
}

const TAG_TO_SKILL: Record<string, string> = {
  "Dynamic Programming": "dynamic-programming",
  Graphs: "graphs",
  Trees: "trees",
};

function computeLeetCodeSignals(profile: LeetCodeFixtureProfile): LeetCodeSyncResult {
  const totalSolved = profile.easySolved + profile.mediumSolved + profile.hardSolved;
  const pts = PROOF_CONFIG.leetcode.points;
  const weightedPoints =
    profile.easySolved * pts.easy +
    profile.mediumSolved * pts.medium +
    profile.hardSolved * pts.hard;

  const signals: LeetCodeSkillSignal[] = [];

  if (totalSolved > 0) {
    const meetsDsaVerified =
      totalSolved >= PROOF_CONFIG.leetcode.dsaThresholds.minSolved &&
      profile.mediumSolved >= PROOF_CONFIG.leetcode.dsaThresholds.minMediums &&
      profile.activeLast12Months;

    const dsaConfidence = meetsDsaVerified
      ? PROOF_CONFIG.leetcode.maxBaseConfidence
      : Number(Math.min(0.65, Math.max(0.20, weightedPoints / 260)).toFixed(2));

    const dsaStrength: "strong" | "weak" = meetsDsaVerified || totalSolved >= 40 ? "strong" : "weak";

    for (const skillId of ["data-structures", "algorithms", "problem-solving"]) {
      signals.push({
        skillId,
        baseConfidence: dsaConfidence,
        strength: dsaStrength,
        summary: {
          totalSolved,
          easySolved: profile.easySolved,
          mediumSolved: profile.mediumSolved,
          hardSolved: profile.hardSolved,
          weightedPoints,
          daysSinceLastSolve: profile.daysSinceLastSolve,
        },
      });
    }
  }

  for (const [tag, count] of Object.entries(profile.tagCounts)) {
    const skillId = TAG_TO_SKILL[tag];
    if (!skillId || count <= 0) continue;
    const baseConfidence = Number(
      Math.min(0.70, (count / PROOF_CONFIG.leetcode.tagMinSolved) * 0.58).toFixed(2)
    );
    signals.push({
      skillId,
      baseConfidence,
      strength: count >= PROOF_CONFIG.leetcode.tagMinSolved ? "strong" : "weak",
      summary: {
        tag,
        solvedInTag: count,
        totalSolved,
      },
    });
  }

  const topTags = Object.entries(profile.tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    username: profile.username,
    usedFixture: true,
    easySolved: profile.easySolved,
    mediumSolved: profile.mediumSolved,
    hardSolved: profile.hardSolved,
    totalSolved,
    topTags,
    signals,
  };
}

export async function syncLeetCodeProfile(rawUsername: string): Promise<LeetCodeSyncResult> {
  const username = rawUsername.trim().toLowerCase();
  const mode = process.env.ADAPTER_MODE ?? "fixture";

  if (mode === "live") {
    try {
      const query = `
        query userPublicStats($username: String!) {
          matchedUser(username: $username) {
            submitStatsGlobal {
              acSubmissionNum { difficulty count }
            }
          }
        }
      `;
      const res = await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { username } }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`LeetCode HTTP ${res.status}`);
      const json = (await res.json()) as {
        data?: { matchedUser?: { submitStatsGlobal?: { acSubmissionNum: Array<{ difficulty: string; count: number }> } } };
      };
      const counts = json.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
      if (!counts) throw new Error("No matchedUser");

      const findCount = (d: string) => counts.find((c) => c.difficulty === d)?.count ?? 0;
      const profile: LeetCodeFixtureProfile = {
        username,
        easySolved: findCount("Easy"),
        mediumSolved: findCount("Medium"),
        hardSolved: findCount("Hard"),
        activeLast12Months: true,
        daysSinceLastSolve: 7,
        tagCounts: {},
      };
      return { ...computeLeetCodeSignals(profile), usedFixture: false };
    } catch {
      const fallback = LEETCODE_FIXTURES[username] ?? LEETCODE_FIXTURES["rahul_codes"];
      return {
        ...computeLeetCodeSignals(fallback),
        usedFixture: true,
        note: "LeetCode did not answer. Showing sample data for now.",
      };
    }
  }

  const fixture = LEETCODE_FIXTURES[username] ?? LEETCODE_FIXTURES["rahul_codes"];
  return computeLeetCodeSignals(fixture);
}
