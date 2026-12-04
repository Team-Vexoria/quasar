export const PROOF_CONFIG = {
  validityDaysDefault: 365,
  recencyFullWindowRatio: 0.5, // 1.0 up to 6 months, linear to 0.5 at 12 months
  recencyAtLimit: 0.5,
  maxConfidence: 0.99,
  thresholds: {
    observedBelow: 0.30,
    verifiedMin: 0.70,
  },
  github: {
    maxBaseConfidence: 0.75,
    weights: {
      codeSize: 0.35,
      commits12m: 0.25,
      distinctRepos: 0.20,
      structure: 0.20,
    },
    strongMinConfidence: 0.45,
  },
  leetcode: {
    maxBaseConfidence: 0.70,
    points: {
      easy: 1,
      medium: 2,
      hard: 4,
    },
    dsaThresholds: {
      minSolved: 100,
      minMediums: 25,
    },
    tagMinSolved: 15,
  },
  assessment: {
    passPercent: 50,
    bands: [
      { minPercent: 85, confidence: 0.90 },
      { minPercent: 70, confidence: 0.75 },
      { minPercent: 50, confidence: 0.45 },
      { minPercent: 0, confidence: 0 },
    ],
    retakeCooldownDays: 7,
  },
  certificate: {
    withUrlConfidence: 0.50,
    withoutUrlConfidence: 0.20,
  },
  mentorAttestation: {
    confidence: 0.70,
  },
  projectWalkthrough: {
    confidence: 0.70,
  },
  otherEvidence: {
    competitionLabInternship: 0.40,
  },
  retention: {
    githubAfterRevokeDays: 90,
    closedDriveYears: 3,
    softDeleteDays: 30,
  },
} as const;

export function scoreToAssessmentConfidence(scorePercent: number): number {
  for (const band of PROOF_CONFIG.assessment.bands) {
    if (scorePercent >= band.minPercent) {
      return band.confidence;
    }
  }
  return 0;
}
