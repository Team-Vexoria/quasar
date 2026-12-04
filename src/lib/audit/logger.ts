import crypto from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import { auditLog } from "@/lib/db/schema";
import type { ProvenaDb } from "@/lib/db/client";
import { computeAuditRowHash } from "./chain";

export type AuditPurpose =
  | "profile_building"
  | "github_reading"
  | "leetcode_reading"
  | "recruiter_sharing"
  | "mock_analytics"
  | "eligibility_evaluation"
  | "governance_audit"
  | "consent_management"
  | "data_export";

export interface AppendAuditParams {
  tx: ProvenaDb;
  tenantId: string;
  actorType: "student" | "officer" | "recruiter" | "agent" | "system";
  actorId: string;
  action: string;
  subjectType: string;
  subjectId: string;
  purpose: AuditPurpose;
  payload?: Record<string, unknown>;
  createdAt?: Date;
}

export async function appendAuditLog(params: AppendAuditParams): Promise<{ seq: number; rowHash: string }> {
  const { tx, tenantId } = params;
  // Take per-tenant advisory lock inside transaction so seq and prevHash never race
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${tenantId}))`);

  const [latest] = await tx
    .select({ seq: auditLog.seq, rowHash: auditLog.rowHash })
    .from(auditLog)
    .where(eq(auditLog.tenantId, tenantId))
    .orderBy(desc(auditLog.seq))
    .limit(1);

  const seq = latest ? latest.seq + 1 : 1;
  const prevHash = latest ? latest.rowHash : "GENESIS";
  const createdAt = params.createdAt ?? new Date();
  const createdAtIso = createdAt.toISOString();
  const payload = params.payload ?? {};

  const rowHash = computeAuditRowHash({
    prevHash,
    tenantId,
    seq,
    actorId: params.actorId,
    action: params.action,
    subjectId: params.subjectId,
    payload,
    createdAtIso,
  });

  await tx.insert(auditLog).values({
    id: crypto.randomUUID(),
    tenantId,
    seq,
    actorType: params.actorType,
    actorId: params.actorId,
    action: params.action,
    subjectType: params.subjectType,
    subjectId: params.subjectId,
    purpose: params.purpose,
    payload,
    createdAt,
    prevHash,
    rowHash,
  });

  return { seq, rowHash };
}
