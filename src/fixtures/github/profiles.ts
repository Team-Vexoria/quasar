export interface GitHubFixtureRepo {
  name: string;
  fork: boolean;
  daysSinceLastCommit: number;
  commitsLast12Months: number;
  languages: Record<string, number>; // bytes of student's own code
  hasTests: boolean;
  hasReadme: boolean;
  hasConfig: boolean;
  dependencies: string[]; // parsed from package.json, requirements.txt, Dockerfile, workflows, sql
}

export interface GitHubFixtureProfile {
  username: string;
  displayName: string;
  repos: GitHubFixtureRepo[];
}

export const GITHUB_FIXTURES: Record<string, GitHubFixtureProfile> = {
  "rahul-mehta-dev": {
    username: "rahul-mehta-dev",
    displayName: "Rahul Mehta",
    repos: [
      {
        name: "campus-ledger-api",
        fork: false,
        daysSinceLastCommit: 12,
        commitsLast12Months: 42,
        languages: { Python: 48000, Shell: 1200 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["fastapi", "pytest", "pydantic"],
      },
      {
        name: "py-log-analyzer",
        fork: false,
        daysSinceLastCommit: 28,
        commitsLast12Months: 31,
        languages: { Python: 36000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["pandas", "scikit-learn"],
      },
      {
        name: "exam-seat-allocator",
        fork: false,
        daysSinceLastCommit: 45,
        commitsLast12Months: 24,
        languages: { Python: 29000, JavaScript: 8400 },
        hasTests: false,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["flask"],
      },
      {
        name: "hostel-mess-tracker",
        fork: false,
        daysSinceLastCommit: 64,
        commitsLast12Months: 19,
        languages: { JavaScript: 18500, HTML: 4200, CSS: 3100 },
        hasTests: false,
        hasReadme: true,
        hasConfig: false,
        dependencies: ["react", "express"],
      },
      {
        name: "dsa-practice-notes",
        fork: false,
        daysSinceLastCommit: 9,
        commitsLast12Months: 55,
        languages: { Python: 22000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: false,
        dependencies: [],
      },
    ],
  },
  "ananya-web-craft": {
    username: "ananya-web-craft",
    displayName: "Ananya Joshi",
    repos: [
      {
        name: "finbridge-ui",
        fork: false,
        daysSinceLastCommit: 5,
        commitsLast12Months: 68,
        languages: { TypeScript: 54000, JavaScript: 12000, CSS: 9000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["react", "next", "tailwindcss"],
      },
      {
        name: "order-service-node",
        fork: false,
        daysSinceLastCommit: 14,
        commitsLast12Months: 38,
        languages: { TypeScript: 32000, SQL: 6400 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["express", "pg", "dockerfile", "github-workflows"],
      },
      {
        name: "design-tokens-kit",
        fork: false,
        daysSinceLastCommit: 22,
        commitsLast12Months: 27,
        languages: { TypeScript: 21000, CSS: 6000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["react"],
      },
    ],
  },
  "rohan-ml-lab": {
    username: "rohan-ml-lab",
    displayName: "Rohan Kulkarni",
    repos: [
      {
        name: "crop-disease-vision",
        fork: false,
        daysSinceLastCommit: 7,
        commitsLast12Months: 49,
        languages: { Python: 62000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["torch", "pandas", "scikit-learn", "fastapi"],
      },
      {
        name: "marathi-ocr-eval",
        fork: false,
        daysSinceLastCommit: 18,
        commitsLast12Months: 34,
        languages: { Python: 41000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["torch", "pandas"],
      },
      {
        name: "sql-query-bench",
        fork: false,
        daysSinceLastCommit: 40,
        commitsLast12Months: 21,
        languages: { Python: 19000, SQL: 11000 },
        hasTests: false,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["dockerfile"],
      },
    ],
  },
  "priya-systems": {
    username: "priya-systems",
    displayName: "Priya Nair",
    repos: [
      {
        name: "raft-kv-store",
        fork: false,
        daysSinceLastCommit: 3,
        commitsLast12Months: 74,
        languages: { Go: 68000, Shell: 4000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["dockerfile", "github-workflows"],
      },
      {
        name: "pg-index-inspector",
        fork: false,
        daysSinceLastCommit: 11,
        commitsLast12Months: 41,
        languages: { Python: 29000, SQL: 15000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: ["psycopg", "dockerfile"],
      },
      {
        name: "http-proxy-c",
        fork: false,
        daysSinceLastCommit: 33,
        commitsLast12Months: 29,
        languages: { C: 38000, "C++": 14000 },
        hasTests: true,
        hasReadme: true,
        hasConfig: true,
        dependencies: [],
      },
    ],
  },
  "kabir-sparse": {
    username: "kabir-sparse",
    displayName: "Kabir Verma",
    repos: [
      {
        name: "college-mini-project",
        fork: false,
        daysSinceLastCommit: 140,
        commitsLast12Months: 5,
        languages: { Java: 6200, HTML: 1500 },
        hasTests: false,
        hasReadme: false,
        hasConfig: false,
        dependencies: [],
      },
    ],
  },
  "empty-student": {
    username: "empty-student",
    displayName: "New Account",
    repos: [],
  },
};
