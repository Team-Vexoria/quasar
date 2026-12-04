-- Provena Postgres 16 Migration 0001
-- Creates tables, non-superuser RLS role, forced RLS policies, audit immutability trigger, and Verified evidence trigger.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'provena_app') THEN
    CREATE ROLE provena_app NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  short_code TEXT NOT NULL,
  city TEXT NOT NULL,
  university_id UUID NOT NULL,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  kind TEXT NOT NULL,
  validity_days INTEGER NOT NULL DEFAULT 365,
  aliases JSONB NOT NULL DEFAULT '[]'::jsonb,
  taxonomy JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS skill_adjacency (
  id UUID PRIMARY KEY,
  skill_id TEXT NOT NULL,
  implies_skill_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  role TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  department TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  user_id UUID NOT NULL,
  roll_no TEXT NOT NULL,
  branch TEXT NOT NULL,
  batch INTEGER NOT NULL,
  cgpa DOUBLE PRECISION NOT NULL,
  active_backlogs INTEGER NOT NULL DEFAULT 0,
  gender TEXT NOT NULL,
  category TEXT NOT NULL,
  college_tier TEXT NOT NULL,
  target_role TEXT NOT NULL DEFAULT 'Backend Developer',
  share_with_recruiters BOOLEAN NOT NULL DEFAULT false,
  location_preference TEXT NOT NULL DEFAULT 'Any',
  availability TEXT NOT NULL DEFAULT 'Immediate',
  dob TEXT NOT NULL DEFAULT '2005-05-12',
  github_username TEXT,
  leetcode_username TEXT,
  needs_support_flag BOOLEAN NOT NULL DEFAULT false,
  soft_deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consents (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  purpose TEXT NOT NULL,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  notice_version TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS student_skills (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  state TEXT NOT NULL,
  confidence DOUBLE PRECISION NOT NULL DEFAULT 0,
  contributions JSONB NOT NULL DEFAULT '[]'::jsonb,
  explanation TEXT NOT NULL DEFAULT '',
  verified_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  hidden_from_recruiters BOOLEAN NOT NULL DEFAULT false,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, skill_id)
);

CREATE TABLE IF NOT EXISTS evidence (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  type TEXT NOT NULL,
  source_url TEXT,
  captured_at TIMESTAMPTZ NOT NULL,
  strength TEXT NOT NULL,
  base_confidence DOUBLE PRECISION NOT NULL,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  retained_after_revoke BOOLEAN NOT NULL DEFAULT false,
  mentor_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS question_bank (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  prompt TEXT NOT NULL,
  options JSONB NOT NULL,
  answer_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  retired BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attempts (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  kind TEXT NOT NULL,
  skill_id TEXT,
  seed TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ,
  score DOUBLE PRECISION NOT NULL DEFAULT 0,
  max_score DOUBLE PRECISION NOT NULL DEFAULT 100,
  detail JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mock_drives (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  role TEXT NOT NULL,
  round1_attempt_id UUID,
  round2_attempt_id UUID,
  round3_attempt_id UUID,
  report JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interview_sets (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  company_id UUID NOT NULL,
  title TEXT NOT NULL,
  jd_text TEXT NOT NULL,
  package_range TEXT NOT NULL DEFAULT '6-9 LPA',
  min_cgpa DOUBLE PRECISION NOT NULL DEFAULT 6.5,
  max_backlogs INTEGER NOT NULL DEFAULT 0,
  reviewed BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS role_skills (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  role_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  importance TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'working',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS drives (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  company_id UUID NOT NULL,
  role_id UUID NOT NULL,
  stage TEXT NOT NULL DEFAULT 'Invited',
  window_start TIMESTAMPTZ NOT NULL,
  window_end TIMESTAMPTZ NOT NULL,
  rule_set_id UUID,
  mode TEXT NOT NULL DEFAULT 'On-campus',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS drive_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  drive_id UUID NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  room TEXT NOT NULL DEFAULT 'Placement Hall A',
  status TEXT NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rule_sets (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  drive_id UUID,
  name TEXT NOT NULL,
  version INTEGER NOT NULL,
  definition JSONB NOT NULL,
  sentence TEXT NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS eligibility_decisions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  drive_id UUID NOT NULL,
  student_id UUID NOT NULL,
  rule_set_id UUID NOT NULL,
  rule_version INTEGER NOT NULL,
  eligible BOOLEAN NOT NULL,
  passed JSONB NOT NULL DEFAULT '[]'::jsonb,
  failed JSONB NOT NULL DEFAULT '[]'::jsonb,
  inputs JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'proposed',
  decided_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appeals (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  decision_id UUID NOT NULL,
  student_id UUID NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  officer_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  drive_id UUID NOT NULL,
  student_id UUID NOT NULL,
  stage TEXT NOT NULL DEFAULT 'eligible',
  shortlisted_at TIMESTAMPTZ,
  recruiter_feedback JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  application_id UUID NOT NULL,
  ctc_lpa DOUBLE PRECISION NOT NULL,
  status TEXT NOT NULL DEFAULT 'offered',
  offered_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roadmaps (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  role_id UUID NOT NULL,
  superseded_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roadmap_steps (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  roadmap_id UUID NOT NULL,
  step_order INTEGER NOT NULL,
  kind TEXT NOT NULL,
  skill_id TEXT,
  title TEXT NOT NULL,
  produces_proof TEXT NOT NULL,
  hours INTEGER NOT NULL DEFAULT 2,
  due_on TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  resource JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_actions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  agent TEXT NOT NULL,
  trigger TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL,
  input_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  output JSONB NOT NULL DEFAULT '{}'::jsonb,
  risk_class TEXT NOT NULL,
  status TEXT NOT NULL,
  decided_by UUID,
  decided_at TIMESTAMPTZ,
  decision_note TEXT,
  model TEXT,
  prompt_version TEXT,
  rule_version INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  agent_action_id UUID NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  proposal JSONB NOT NULL,
  evidence JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'proposed',
  decided_by UUID,
  decided_at TIMESTAMPTZ,
  decision_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  seq INTEGER NOT NULL,
  actor_type TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  subject_type TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  purpose TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL,
  prev_hash TEXT NOT NULL,
  row_hash TEXT NOT NULL,
  UNIQUE (tenant_id, seq)
);

CREATE TABLE IF NOT EXISTS email_threads (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  company_id UUID NOT NULL,
  direction TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent',
  parsed JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  user_id UUID NOT NULL,
  text TEXT NOT NULL,
  link TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fairness_reports (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  drive_id UUID NOT NULL,
  stage TEXT NOT NULL,
  group_kind TEXT NOT NULL,
  rows JSONB NOT NULL DEFAULT '[]'::jsonb,
  flagged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interventions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  title TEXT NOT NULL,
  cohort JSONB NOT NULL,
  held_on TIMESTAMPTZ NOT NULL,
  before_metrics JSONB NOT NULL,
  after_metrics JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recruiter_access (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  user_id UUID NOT NULL,
  company_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'Invited',
  allowed_drive_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  first_engaged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS grievances (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  student_id UUID NOT NULL,
  subject TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Grants to provena_app
GRANT USAGE ON SCHEMA public TO provena_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO provena_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO provena_app;

-- Enable & Force Row Level Security on every tenant-scoped table
DO $$
DECLARE
  tbl TEXT;
  tenant_tables TEXT[] := ARRAY[
    'users', 'students', 'consents', 'student_skills', 'evidence',
    'question_bank', 'attempts', 'mock_drives', 'interview_sets',
    'companies', 'roles', 'role_skills', 'drives', 'drive_events',
    'rule_sets', 'eligibility_decisions', 'appeals', 'applications',
    'offers', 'roadmaps', 'roadmap_steps', 'agent_actions', 'approvals',
    'audit_log', 'email_threads', 'notifications', 'fairness_reports',
    'interventions', 'recruiter_access', 'grievances'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I USING (tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid)',
      tbl
    );
  END LOOP;
END
$$;

-- Tamper-evident append-only audit_log trigger
CREATE OR REPLACE FUNCTION audit_no_change() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_no_update ON audit_log;
CREATE TRIGGER audit_no_update
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_no_change();

-- Rule sets are immutable (versioned inserts only)
CREATE OR REPLACE FUNCTION rule_sets_no_change() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'rule_sets are immutable; insert a new version instead';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS rule_sets_immutable ON rule_sets;
CREATE TRIGGER rule_sets_immutable
  BEFORE UPDATE OR DELETE ON rule_sets
  FOR EACH ROW EXECUTE FUNCTION rule_sets_no_change();

-- Database-level guard: never allow student_skills.state = 'verified' without strong non-stale evidence & confidence >= 0.70
CREATE OR REPLACE FUNCTION verify_skill_evidence_before_verified() RETURNS TRIGGER AS $$
DECLARE
  validity INTEGER := 365;
  has_strong BOOLEAN := FALSE;
BEGIN
  IF NEW.state = 'verified' THEN
    IF NEW.confidence < 0.70 THEN
      RAISE EXCEPTION 'Cannot mark skill % as verified with confidence % (< 0.70)', NEW.skill_id, NEW.confidence;
    END IF;

    SELECT COALESCE(validity_days, 365) INTO validity FROM skills WHERE id = NEW.skill_id;

    SELECT EXISTS (
      SELECT 1
      FROM evidence e
      WHERE e.student_id = NEW.student_id
        AND e.skill_id = NEW.skill_id
        AND e.strength = 'strong'
        AND e.base_confidence > 0
        AND e.captured_at >= (now() - make_interval(days => validity))
    ) INTO has_strong;

    IF NOT has_strong THEN
      RAISE EXCEPTION 'Cannot mark skill % as verified without strong non-stale evidence', NEW.skill_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS student_skills_verified_guard ON student_skills;
CREATE TRIGGER student_skills_verified_guard
  BEFORE INSERT OR UPDATE ON student_skills
  FOR EACH ROW EXECUTE FUNCTION verify_skill_evidence_before_verified();
