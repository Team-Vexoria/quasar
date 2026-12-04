export interface LeetCodeFixtureProfile {
  username: string;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  activeLast12Months: boolean;
  daysSinceLastSolve: number;
  tagCounts: Record<string, number>;
}

export const LEETCODE_FIXTURES: Record<string, LeetCodeFixtureProfile> = {
  rahul_codes: {
    username: "rahul_codes",
    easySolved: 118,
    mediumSolved: 68,
    hardSolved: 14,
    activeLast12Months: true,
    daysSinceLastSolve: 4,
    tagCounts: {
      Arrays: 64,
      Strings: 42,
      "Hash Table": 38,
      Trees: 22,
      Graphs: 18,
      "Dynamic Programming": 16,
      Sorting: 29,
    },
  },
  ananya_js: {
    username: "ananya_js",
    easySolved: 92,
    mediumSolved: 48,
    hardSolved: 9,
    activeLast12Months: true,
    daysSinceLastSolve: 7,
    tagCounts: {
      Arrays: 51,
      Strings: 36,
      Trees: 19,
      "Dynamic Programming": 12,
    },
  },
  rohan_ml: {
    username: "rohan_ml",
    easySolved: 84,
    mediumSolved: 41,
    hardSolved: 11,
    activeLast12Months: true,
    daysSinceLastSolve: 10,
    tagCounts: {
      Arrays: 45,
      "Dynamic Programming": 21,
      Graphs: 17,
      Trees: 16,
    },
  },
  priya_sys: {
    username: "priya_sys",
    easySolved: 130,
    mediumSolved: 95,
    hardSolved: 28,
    activeLast12Months: true,
    daysSinceLastSolve: 2,
    tagCounts: {
      Arrays: 72,
      Graphs: 34,
      Trees: 31,
      "Dynamic Programming": 29,
    },
  },
  kabir_v: {
    username: "kabir_v",
    easySolved: 26,
    mediumSolved: 6,
    hardSolved: 0,
    activeLast12Months: true,
    daysSinceLastSolve: 48,
    tagCounts: {
      Arrays: 14,
      Strings: 8,
    },
  },
  new_lc: {
    username: "new_lc",
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    activeLast12Months: false,
    daysSinceLastSolve: 999,
    tagCounts: {},
  },
};
