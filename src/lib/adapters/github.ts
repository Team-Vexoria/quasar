import { GITHUB_FIXTURES, type GitHubFixtureRepo } from "@/fixtures/github/profiles";
import { PROOF_CONFIG } from "@/lib/proof/config";

export interface GitHubSkillSignal {
  skillId: string;
  baseConfidence: number;
  strength: "strong" | "weak";
  repoCount: number;
  latestCommitDays: number;
  sourceUrl: string;
  summary: Record<string, unknown>;
}

export interface GitHubSyncResult {
  username: string;
  usedFixture: boolean;
  note?: string;
  reposFound: number;
  languagesDetected: string[];
  frameworksDetected: string[];
  signals: GitHubSkillSignal[];
}

const LANGUAGE_TO_SKILL: Record<string, string> = {
  Python: "python",
  Java: "java",
  JavaScript: "javascript",
  TypeScript: "typescript",
  C: "c",
  "C++": "cpp",
  Go: "go",
  SQL: "sql",
  HTML: "html-css",
  CSS: "html-css",
  Shell: "linux",
};

const DEP_TO_SKILL: Record<string, { skillId: string; label: string }> = {
  react: { skillId: "react", label: "React" },
  next: { skillId: "nextjs", label: "Next.js" },
  express: { skillId: "express", label: "Express" },
  fastapi: { skillId: "rest-apis", label: "FastAPI / REST APIs" },
  flask: { skillId: "rest-apis", label: "Flask / REST APIs" },
  pandas: { skillId: "pandas", label: "Pandas" },
  "scikit-learn": { skillId: "scikit-learn", label: "scikit-learn" },
  torch: { skillId: "pytorch", label: "PyTorch" },
  dockerfile: { skillId: "docker", label: "Docker" },
  "github-workflows": { skillId: "ci-cd", label: "GitHub Actions CI/CD" },
  pg: { skillId: "postgresql", label: "PostgreSQL" },
  psycopg: { skillId: "postgresql", label: "PostgreSQL" },
};

function computeLanguageConfidence(params: {
  totalBytes: number;
  commits12m: number;
  distinctRepos: number;
  structureScore: number;
}): number {
  const sizeNorm = Math.min(1, Math.log10(Math.max(100, params.totalBytes)) / 5.1); // ~125KB = 1.0
  const commitNorm = Math.min(1, params.commits12m / 65);
  const repoNorm = Math.min(1, params.distinctRepos / 4);
  const w = PROOF_CONFIG.github.weights;
  const raw =
    sizeNorm * w.codeSize +
    commitNorm * w.commits12m +
    repoNorm * w.distinctRepos +
    params.structureScore * w.structure;

  // Scale smoothly up to maxBaseConfidence (0.75)
  const scaled = Math.min(PROOF_CONFIG.github.maxBaseConfidence, raw * 0.92);
  return Number(Math.max(0.15, scaled).toFixed(2));
}

function analyzeRepos(username: string, repos: GitHubFixtureRepo[]): Omit<GitHubSyncResult, "usedFixture" | "note"> {
  const nonForks = repos.filter((r) => !r.fork);
  const langAgg = new Map<
    string,
    { bytes: number; commits: number; repos: Set<string>; latestDays: number; structureSum: number }
  >();
  const depAgg = new Map<
    string,
    { repos: Set<string>; commits: number; latestDays: number; labels: Set<string>; structureSum: number }
  >();

  const languagesDetected = new Set<string>();
  const frameworksDetected = new Set<string>();

  for (const repo of nonForks) {
    const struct =
      (repo.hasTests ? 0.4 : 0) + (repo.hasReadme ? 0.3 : 0) + (repo.hasConfig ? 0.3 : 0);

    for (const [lang, bytes] of Object.entries(repo.languages)) {
      languagesDetected.add(lang);
      const skillId = LANGUAGE_TO_SKILL[lang];
      if (!skillId) continue;

      const cur = langAgg.get(skillId) ?? {
        bytes: 0,
        commits: 0,
        repos: new Set<string>(),
        latestDays: 999,
        structureSum: 0,
      };
      cur.bytes += bytes;
      cur.commits += repo.commitsLast12Months;
      cur.repos.add(repo.name);
      cur.latestDays = Math.min(cur.latestDays, repo.daysSinceLastCommit);
      cur.structureSum += struct;
      langAgg.set(skillId, cur);
    }

    for (const dep of repo.dependencies) {
      const mapping = DEP_TO_SKILL[dep.toLowerCase()];
      if (!mapping) continue;
      frameworksDetected.add(mapping.label);
      const cur = depAgg.get(mapping.skillId) ?? {
        repos: new Set<string>(),
        commits: 0,
        latestDays: 999,
        labels: new Set<string>(),
        structureSum: 0,
      };
      cur.repos.add(repo.name);
      cur.commits += repo.commitsLast12Months;
      cur.latestDays = Math.min(cur.latestDays, repo.daysSinceLastCommit);
      cur.labels.add(mapping.label);
      cur.structureSum += struct;
      depAgg.set(mapping.skillId, cur);
    }
  }

  const signals: GitHubSkillSignal[] = [];

  for (const [skillId, agg] of langAgg.entries()) {
    const avgStruct = agg.repos.size > 0 ? agg.structureSum / agg.repos.size : 0;
    const baseConfidence = computeLanguageConfidence({
      totalBytes: agg.bytes,
      commits12m: agg.commits,
      distinctRepos: agg.repos.size,
      structureScore: avgStruct,
    });
    const isStrong = agg.repos.size >= 2 && agg.bytes >= 15000 && baseConfidence >= PROOF_CONFIG.github.strongMinConfidence;

    signals.push({
      skillId,
      baseConfidence,
      strength: isStrong ? "strong" : "weak",
      repoCount: agg.repos.size,
      latestCommitDays: agg.latestDays,
      sourceUrl: `https://github.com/${username}`,
      summary: {
        repoCount: agg.repos.size,
        repos: Array.from(agg.repos),
        bytes: agg.bytes,
        commits12m: agg.commits,
        latestCommitDays: agg.latestDays,
      },
    });
  }

  for (const [skillId, agg] of depAgg.entries()) {
    if (langAgg.has(skillId)) continue;
    const baseConfidence = Number(
      Math.min(0.68, 0.30 + agg.repos.size * 0.14 + Math.min(0.18, agg.commits / 200)).toFixed(2)
    );
    const isStrong = agg.repos.size >= 2 || baseConfidence >= 0.55;
    signals.push({
      skillId,
      baseConfidence,
      strength: isStrong ? "strong" : "weak",
      repoCount: agg.repos.size,
      latestCommitDays: agg.latestDays,
      sourceUrl: `https://github.com/${username}`,
      summary: {
        repoCount: agg.repos.size,
        repos: Array.from(agg.repos),
        frameworks: Array.from(agg.labels),
        latestCommitDays: agg.latestDays,
      },
    });
  }

  // Git skill signal whenever >= 2 active repos exist
  if (nonForks.length >= 2) {
    const totalCommits = nonForks.reduce((s, r) => s + r.commitsLast12Months, 0);
    const latestDays = Math.min(...nonForks.map((r) => r.daysSinceLastCommit));
    signals.push({
      skillId: "git",
      baseConfidence: totalCommits >= 40 ? 0.70 : 0.45,
      strength: "strong",
      repoCount: nonForks.length,
      latestCommitDays: latestDays,
      sourceUrl: `https://github.com/${username}`,
      summary: {
        repoCount: nonForks.length,
        commits12m: totalCommits,
        latestCommitDays: latestDays,
      },
    });
  }

  return {
    username,
    reposFound: nonForks.length,
    languagesDetected: Array.from(languagesDetected),
    frameworksDetected: Array.from(frameworksDetected),
    signals,
  };
}

export async function syncGitHubProfile(rawUsername: string): Promise<GitHubSyncResult> {
  const username = rawUsername.trim().toLowerCase();
  const mode = process.env.ADAPTER_MODE ?? "fixture";

  if (mode === "live") {
    try {
      const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
        "User-Agent": "Provena-Placement-Platform",
      };
      if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      }
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=20&sort=updated`, {
        headers,
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        throw new Error(`GitHub HTTP ${res.status}`);
      }
      const rawRepos = (await res.json()) as Array<{
        name: string;
        fork: boolean;
        language: string | null;
        pushed_at: string;
      }>;
      const mapped: GitHubFixtureRepo[] = rawRepos
        .filter((r) => !r.fork)
        .slice(0, 10)
        .map((r) => {
          const days = Math.max(
            1,
            Math.round((Date.now() - new Date(r.pushed_at).getTime()) / (24 * 60 * 60 * 1000))
          );
          return {
            name: r.name,
            fork: false,
            daysSinceLastCommit: days,
            commitsLast12Months: days < 365 ? 20 : 2,
            languages: r.language ? { [r.language]: 28000 } : {},
            hasTests: false,
            hasReadme: true,
            hasConfig: true,
            dependencies: [],
          };
        });
      return { ...analyzeRepos(username, mapped), usedFixture: false };
    } catch {
      const fallback = GITHUB_FIXTURES[username] ?? GITHUB_FIXTURES["rahul-mehta-dev"];
      return {
        ...analyzeRepos(fallback.username, fallback.repos),
        usedFixture: true,
        note: "GitHub did not answer. We are showing the sample data for now.",
      };
    }
  }

  const fixture = GITHUB_FIXTURES[username] ?? GITHUB_FIXTURES["rahul-mehta-dev"];
  return {
    ...analyzeRepos(fixture.username, fixture.repos),
    usedFixture: true,
  };
}
