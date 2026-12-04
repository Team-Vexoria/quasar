import Link from "next/link";
import { eq } from "drizzle-orm";
import { requireWorkspaceSession } from "@/lib/auth/current-user";
import { withTenant } from "@/lib/db/client";
import { companies, drives, roles } from "@/lib/db/schema";
import { LedgerLine } from "@/components/LedgerLine";

export const dynamic = "force-dynamic";

export default async function StudentCompaniesPage() {
  const { session } = await requireWorkspaceSession();
  const list = await withTenant(session.tenantId, session.role, async (tx) =>
    tx
      .select({
        companyName: companies.name,
        roleTitle: roles.title,
        packageRange: roles.packageRange,
        windowStart: drives.windowStart,
      })
      .from(drives)
      .innerJoin(companies, eq(drives.companyId, companies.id))
      .innerJoin(roles, eq(drives.roleId, roles.id))
  );

  return (
    <div className="space-y-6 animate-archetype-fade max-w-3xl">
      <div>
        <p className="font-mono-proof text-[14px] text-[#5C6860] uppercase tracking-wider">
          Scheduled for Phase 2
        </p>
        <h1 className="page-title mt-1">Companies that fit you</h1>
      </div>
      <div className="studio-desk p-6 sm:p-8 space-y-5">
        <p className="text-[16px] text-[#15201A]">
          Full gap analysis, skill ribbons, worth-learning suggestions, and dated roadmaps unlock in Phase 2.
        </p>
        <div>
          {list.map((c, i) => (
            <LedgerLine
              key={i}
              label={`${c.companyName} — ${c.roleTitle}`}
              value={`${c.packageRange} · ${new Date(c.windowStart).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
            />
          ))}
        </div>
        <Link href="/student/proof" className="btn-emerald">
          Return to My proof
        </Link>
      </div>
    </div>
  );
}
