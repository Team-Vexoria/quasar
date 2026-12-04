import { requireWorkspaceSession } from "@/lib/auth/current-user";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { LedgerLine } from "@/components/LedgerLine";

export const dynamic = "force-dynamic";

export default async function OfficerDeskPage() {
  const { session, collegeName } = await requireWorkspaceSession();

  return (
    <WorkspaceShell role={session.role} userName={session.name} collegeName={collegeName}>
      <div className="space-y-6 animate-archetype-fade max-w-3xl">
        <div>
          <p className="font-mono-proof text-[14px] text-[#5C6860] uppercase tracking-wider">
            T&amp;P Officer Workspace · {collegeName}
          </p>
          <h1 className="page-title mt-1">Officer desk</h1>
        </div>
        <div className="studio-desk p-6 sm:p-8 space-y-5">
          <p className="text-[16px] text-[#15201A]">
            The approval tray, versioned sentence rule builder, cohort mosaic, and audit verification chain are planned across Phases 3 and 4.
          </p>
          <div>
            <LedgerLine label="Signed in as" value={session.name} />
            <LedgerLine label="Tenant isolation" value="Postgres RLS active" highlight="leaf" />
            <LedgerLine label="UI Kit preview" value="/styleguide" />
          </div>
          <a href="/styleguide" className="btn-emerald">
            Inspect Desk Tray in UI Kit
          </a>
        </div>
      </div>
    </WorkspaceShell>
  );
}
