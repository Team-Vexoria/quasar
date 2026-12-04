import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  shortCode: text("short_code").notNull(),
  city: text("city").notNull(),
  universityId: uuid("university_id").notNull(),
  config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey(),
    tenantId: uuid("tenant_id").notNull(),
    role: text("role").notNull(), // student | officer | recruiter | mentor | dept_head | college_admin | university_admin
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    department: text("department"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)]
);

export const students = pgTable("students", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  userId: uuid("user_id").notNull(),
  rollNo: text("roll_no").notNull(),
  branch: text("branch").notNull(),
  batch: integer("batch").notNull(),
  cgpa: doublePrecision("cgpa").notNull(),
  activeBacklogs: integer("active_backlogs").notNull().default(0),
  gender: text("gender").notNull(),
  category: text("category").notNull(),
  collegeTier: text("college_tier").notNull(),
  targetRole: text("target_role").notNull().default("Backend Developer"),
  shareWithRecruiters: boolean("share_with_recruiters").notNull().default(false),
  locationPreference: text("location_preference").notNull().default("Any"),
  availability: text("availability").notNull().default("Immediate"),
  dob: text("dob").notNull().default("2005-05-12"),
  githubUsername: text("github_username"),
  leetcodeUsername: text("leetcode_username"),
  needsSupportFlag: boolean("needs_support_flag").notNull().default(false),
  softDeletedAt: timestamp("soft_deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const consents = pgTable("consents", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  studentId: uuid("student_id").notNull(),
  purpose: text("purpose").notNull(), // profile_building | github_reading | leetcode_reading | recruiter_sharing | mock_analytics
  grantedAt: timestamp("granted_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  noticeVersion: text("notice_version").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const skills = pgTable("skills", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  group: text("group_name").notNull(),
  kind: text("kind").notNull(),
  validityDays: integer("validity_days").notNull().default(365),
  aliases: jsonb("aliases").$type<string[]>().notNull().default([]),
  taxonomy: jsonb("taxonomy").$type<Record<string, string>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const skillAdjacency = pgTable("skill_adjacency", {
  id: uuid("id").primaryKey(),
  skillId: text("skill_id").notNull(),
  impliesSkillId: text("implies_skill_id").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const studentSkills = pgTable(
  "student_skills",
  {
    id: uuid("id").primaryKey(),
    tenantId: uuid("tenant_id").notNull(),
    studentId: uuid("student_id").notNull(),
    skillId: text("skill_id").notNull(),
    state: text("state").notNull(), // claimed | observed | evidence_linked | verified | expired
    confidence: doublePrecision("confidence").notNull().default(0),
    contributions: jsonb("contributions").$type<unknown[]>().notNull().default([]),
    explanation: text("explanation").notNull().default(""),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    hiddenFromRecruiters: boolean("hidden_from_recruiters").notNull().default(false),
    source: text("source").notNull().default("manual"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("student_skills_unique_idx").on(t.studentId, t.skillId)]
);

export const evidence = pgTable("evidence", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  studentId: uuid("student_id").notNull(),
  skillId: text("skill_id").notNull(),
  type: text("type").notNull(), // github | leetcode | assessment | certificate | mentor | walkthrough | competition | lab | internship
  sourceUrl: text("source_url"),
  capturedAt: timestamp("captured_at", { withTimezone: true }).notNull(),
  strength: text("strength").notNull(), // strong | weak
  baseConfidence: doublePrecision("base_confidence").notNull(),
  summary: jsonb("summary").$type<Record<string, unknown>>().notNull().default({}),
  retainedAfterRevoke: boolean("retained_after_revoke").notNull().default(false),
  mentorStatus: text("mentor_status"), // pending | attested | declined
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const questionBank = pgTable("question_bank", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  skillId: text("skill_id").notNull(),
  topic: text("topic").notNull(),
  difficulty: text("difficulty").notNull(),
  prompt: text("prompt").notNull(),
  options: jsonb("options").$type<string[]>().notNull(),
  answerIndex: integer("answer_index").notNull(),
  explanation: text("explanation").notNull(),
  retired: boolean("retired").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const attempts = pgTable("attempts", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  studentId: uuid("student_id").notNull(),
  kind: text("kind").notNull(), // skill_test | aptitude | coding | interview
  skillId: text("skill_id"),
  seed: text("seed").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  score: doublePrecision("score").notNull().default(0),
  maxScore: doublePrecision("max_score").notNull().default(100),
  detail: jsonb("detail").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const mockDrives = pgTable("mock_drives", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  studentId: uuid("student_id").notNull(),
  role: text("role").notNull(),
  round1AttemptId: uuid("round1_attempt_id"),
  round2AttemptId: uuid("round2_attempt_id"),
  round3AttemptId: uuid("round3_attempt_id"),
  report: jsonb("report").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const interviewSets = pgTable("interview_sets", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  questions: jsonb("questions").$type<unknown[]>().notNull().default([]),
  approvedBy: uuid("approved_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const companies = pgTable("companies", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  name: text("name").notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const roles = pgTable("roles", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  title: text("title").notNull(),
  jdText: text("jd_text").notNull(),
  packageRange: text("package_range").notNull().default("6–9 LPA"),
  minCgpa: doublePrecision("min_cgpa").notNull().default(6.5),
  maxBacklogs: integer("max_backlogs").notNull().default(0),
  reviewed: boolean("reviewed").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const roleSkills = pgTable("role_skills", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  roleId: uuid("role_id").notNull(),
  skillId: text("skill_id").notNull(),
  importance: text("importance").notNull(), // must | should | nice
  level: text("level").notNull().default("working"), // basic | working | strong
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const drives = pgTable("drives", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  roleId: uuid("role_id").notNull(),
  stage: text("stage").notNull().default("Invited"),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  windowEnd: timestamp("window_end", { withTimezone: true }).notNull(),
  ruleSetId: uuid("rule_set_id"),
  mode: text("mode").notNull().default("On-campus"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const driveEvents = pgTable("drive_events", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  driveId: uuid("drive_id").notNull(),
  kind: text("kind").notNull(), // visit | test | shortlist | interview | offer | holiday
  title: text("title").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  room: text("room").notNull().default("Placement Hall A"),
  status: text("status").notNull().default("scheduled"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const ruleSets = pgTable("rule_sets", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  driveId: uuid("drive_id"),
  name: text("name").notNull(),
  version: integer("version").notNull(),
  definition: jsonb("definition").$type<Record<string, unknown>>().notNull(),
  sentence: text("sentence").notNull(),
  createdBy: uuid("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const eligibilityDecisions = pgTable("eligibility_decisions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  driveId: uuid("drive_id").notNull(),
  studentId: uuid("student_id").notNull(),
  ruleSetId: uuid("rule_set_id").notNull(),
  ruleVersion: integer("rule_version").notNull(),
  eligible: boolean("eligible").notNull(),
  passed: jsonb("passed").$type<string[]>().notNull().default([]),
  failed: jsonb("failed").$type<string[]>().notNull().default([]),
  inputs: jsonb("inputs").$type<Record<string, unknown>>().notNull().default({}),
  status: text("status").notNull().default("proposed"), // proposed | approved | rejected
  decidedBy: uuid("decided_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const appeals = pgTable("appeals", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  decisionId: uuid("decision_id").notNull(),
  studentId: uuid("student_id").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  officerNote: text("officer_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const applications = pgTable("applications", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  driveId: uuid("drive_id").notNull(),
  studentId: uuid("student_id").notNull(),
  stage: text("stage").notNull().default("eligible"), // eligible | shortlisted_proposed | shortlisted | interviewed | offered
  shortlistedAt: timestamp("shortlisted_at", { withTimezone: true }),
  recruiterFeedback: jsonb("recruiter_feedback").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const offers = pgTable("offers", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  applicationId: uuid("application_id").notNull(),
  ctcLpa: doublePrecision("ctc_lpa").notNull(),
  status: text("status").notNull().default("offered"), // offered | accepted | declined | joined
  offeredAt: timestamp("offered_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const roadmaps = pgTable("roadmaps", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  studentId: uuid("student_id").notNull(),
  roleId: uuid("role_id").notNull(),
  supersededBy: uuid("superseded_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const roadmapSteps = pgTable("roadmap_steps", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  roadmapId: uuid("roadmap_id").notNull(),
  stepOrder: integer("step_order").notNull(),
  kind: text("kind").notNull(), // prove | learn | build | retake
  skillId: text("skill_id"),
  title: text("title").notNull(),
  producesProof: text("produces_proof").notNull(),
  hours: integer("hours").notNull().default(2),
  dueOn: timestamp("due_on", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("pending"), // pending | waiting_for_proof | completed
  resource: jsonb("resource").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const agentActions = pgTable("agent_actions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  agent: text("agent").notNull(),
  trigger: text("trigger").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }).notNull(),
  inputSummary: jsonb("input_summary").$type<Record<string, unknown>>().notNull().default({}),
  output: jsonb("output").$type<Record<string, unknown>>().notNull().default({}),
  riskClass: text("risk_class").notNull(), // auto | needs_approval
  status: text("status").notNull(), // done | proposed | approved | rejected | edited
  decidedBy: uuid("decided_by"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  decisionNote: text("decision_note"),
  model: text("model"),
  promptVersion: text("prompt_version"),
  ruleVersion: integer("rule_version"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const approvals = pgTable("approvals", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  agentActionId: uuid("agent_action_id").notNull(),
  kind: text("kind").notNull(), // eligibility | shortlist | at_risk | slot | bulk_mail | fairness | interview_set | appeal
  title: text("title").notNull(),
  proposal: jsonb("proposal").$type<Record<string, unknown>>().notNull(),
  evidence: jsonb("evidence").$type<Record<string, unknown>>().notNull(),
  status: text("status").notNull().default("proposed"), // proposed | approved | rejected | edited
  decidedBy: uuid("decided_by"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  decisionNote: text("decision_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").primaryKey(),
    tenantId: uuid("tenant_id").notNull(),
    seq: integer("seq").notNull(),
    actorType: text("actor_type").notNull(), // student | officer | recruiter | agent | system
    actorId: text("actor_id").notNull(),
    action: text("action").notNull(),
    subjectType: text("subject_type").notNull(),
    subjectId: text("subject_id").notNull(),
    purpose: text("purpose").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    prevHash: text("prev_hash").notNull(),
    rowHash: text("row_hash").notNull(),
  },
  (t) => [uniqueIndex("audit_log_tenant_seq_idx").on(t.tenantId, t.seq)]
);

export const emailThreads = pgTable("email_threads", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  direction: text("direction").notNull(), // outbound | inbound
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("sent"), // drafted | sent | opened | replied | accepted | declined
  parsed: jsonb("parsed").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  userId: uuid("user_id").notNull(),
  text: text("text").notNull(),
  link: text("link").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const fairnessReports = pgTable("fairness_reports", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  driveId: uuid("drive_id").notNull(),
  stage: text("stage").notNull(),
  groupKind: text("group_kind").notNull(),
  rows: jsonb("rows").$type<unknown[]>().notNull().default([]),
  flagged: boolean("flagged").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const interventions = pgTable("interventions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  skillId: text("skill_id").notNull(),
  title: text("title").notNull(),
  cohort: jsonb("cohort").$type<Record<string, unknown>>().notNull(),
  heldOn: timestamp("held_on", { withTimezone: true }).notNull(),
  before: jsonb("before_metrics").$type<Record<string, unknown>>().notNull(),
  after: jsonb("after_metrics").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const recruiterAccess = pgTable("recruiter_access", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  userId: uuid("user_id").notNull(),
  companyId: uuid("company_id").notNull(),
  status: text("status").notNull().default("Invited"), // Invited | Approved | Suspended
  allowedDriveIds: jsonb("allowed_drive_ids").$type<string[]>().notNull().default([]),
  invitedAt: timestamp("invited_at", { withTimezone: true }).defaultNow().notNull(),
  firstEngagedAt: timestamp("first_engaged_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const grievances = pgTable("grievances", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  studentId: uuid("student_id").notNull(),
  subject: text("subject").notNull(),
  details: text("details").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
