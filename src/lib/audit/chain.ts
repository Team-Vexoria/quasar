import crypto from "node:crypto";

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  const entries = keys
    .filter((k) => obj[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`);
  return `{${entries.join(",")}}`;
}

export interface AuditHashInput {
  prevHash: string;
  tenantId: string;
  seq: number;
  actorId: string;
  action: string;
  subjectId: string;
  payload: unknown;
  createdAtIso: string;
}

export function computeAuditRowHash(input: AuditHashInput): string {
  const preimage =
    input.prevHash +
    input.tenantId +
    String(input.seq) +
    input.actorId +
    input.action +
    input.subjectId +
    canonicalJson(input.payload) +
    input.createdAtIso;
  return crypto.createHash("sha256").update(preimage).digest("hex");
}

export interface AuditChainRow {
  seq: number;
  tenantId: string;
  actorId: string;
  action: string;
  subjectId: string;
  payload: unknown;
  createdAt: string;
  prevHash: string;
  rowHash: string;
}

export function verifyAuditChain(rows: AuditChainRow[]): {
  intact: boolean;
  checkedCount: number;
  lastSeq: number;
  brokenSeq: number | null;
  reason: string | null;
} {
  if (rows.length === 0) {
    return { intact: true, checkedCount: 0, lastSeq: 0, brokenSeq: null, reason: null };
  }

  const sorted = [...rows].sort((a, b) => a.seq - b.seq);
  let expectedPrev = "GENESIS";

  for (const row of sorted) {
    if (row.prevHash !== expectedPrev) {
      return {
        intact: false,
        checkedCount: sorted.indexOf(row),
        lastSeq: row.seq,
        brokenSeq: row.seq,
        reason: `prev_hash mismatch at seq ${row.seq}`,
      };
    }

    const expectedHash = computeAuditRowHash({
      prevHash: row.prevHash,
      tenantId: row.tenantId,
      seq: row.seq,
      actorId: row.actorId,
      action: row.action,
      subjectId: row.subjectId,
      payload: row.payload,
      createdAtIso: row.createdAt,
    });

    if (row.rowHash !== expectedHash) {
      return {
        intact: false,
        checkedCount: sorted.indexOf(row),
        lastSeq: row.seq,
        brokenSeq: row.seq,
        reason: `row_hash mismatch at seq ${row.seq}`,
      };
    }

    expectedPrev = row.rowHash;
  }

  return {
    intact: true,
    checkedCount: sorted.length,
    lastSeq: sorted[sorted.length - 1].seq,
    brokenSeq: null,
    reason: null,
  };
}
