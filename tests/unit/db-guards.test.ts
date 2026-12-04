import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { getSystemDb, withTenant } from "@/lib/db/client";
import { auditLog, studentSkills, tenants } from "@/lib/db/schema";
import { appendAuditLog } from "@/lib/audit/logger";
import { verifyAuditChain } from "@/lib/audit/chain";
import { eq } from "drizzle-orm";

describe("Database Triggers & Tenant RLS Guards", () => {
  it("refuses verified state without strong non-stale evidence, enforces append-only audit_log, and isolates tenants", async () => {
    const db = await getSystemDb();
    const tenantA = crypto.randomUUID();
    const tenantB = crypto.randomUUID();
    const uniId = crypto.randomUUID();

    await db.insert(tenants).values([
      { id: tenantA, name: "College A", shortCode: "COLA", city: "Mumbai", universityId: uniId, config: {} },
      { id: tenantB, name: "College B", shortCode: "COLB", city: "Pune", universityId: uniId, config: {} },
    ]);

    // 1. Trigger rejects verified state without strong evidence
    const studentA = crypto.randomUUID();
    await expect(
      withTenant(tenantA, "system", async (tx) => {
        await tx.insert(studentSkills).values({
          id: crypto.randomUUID(),
          tenantId: tenantA,
          studentId: studentA,
          skillId: "sql",
          state: "verified",
          confidence: 0.85,
          contributions: [],
          explanation: "Illegal verified insert",
        });
      })
    ).rejects.toThrow(/without strong non-stale evidence/);

    // 2. Append-only audit_log + verify chain + trigger rejects update/delete
    await withTenant(tenantA, "system", async (tx) => {
      await appendAuditLog({
        tx,
        tenantId: tenantA,
        actorType: "system",
        actorId: "test-runner",
        action: "init_check",
        subjectType: "tenant",
        subjectId: tenantA,
        purpose: "governance_audit",
        payload: { ok: true },
      });
    });

    const rowsA = await withTenant(tenantA, "officer", async (tx) =>
      tx.select().from(auditLog).where(eq(auditLog.tenantId, tenantA))
    );
    expect(rowsA.length).toBe(1);

    const chainCheck = verifyAuditChain(
      rowsA.map((r) => ({
        seq: r.seq,
        tenantId: r.tenantId,
        actorId: r.actorId,
        action: r.action,
        subjectId: r.subjectId,
        payload: r.payload,
        createdAt: new Date(r.createdAt).toISOString(),
        prevHash: r.prevHash,
        rowHash: r.rowHash,
      }))
    );
    expect(chainCheck.intact).toBe(true);

    await expect(
      withTenant(tenantA, "officer", async (tx) => {
        await tx.delete(auditLog).where(eq(auditLog.tenantId, tenantA));
      })
    ).rejects.toThrow(/append-only/);

    // 3. Tenant B cannot see Tenant A's rows via RLS
    const rowsB = await withTenant(tenantB, "officer", async (tx) => tx.select().from(auditLog));
    expect(rowsB.length).toBe(0);
  });
});
