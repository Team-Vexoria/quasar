import { requireWorkspaceSession } from "@/lib/auth/current-user";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { LedgerLine } from "@/components/LedgerLine";

export const dynamic = "force-dynamic";

export default async function RecruiterSearchPage() {
  const { session, collegeName } = await requireWorkspaceSession();

  return (
    <WorkspaceShell role={session.role} userName={session.name} collegeName={collegeName}>
      <div className="space-y-6 animate-archetype-fade max-w-3xl">
        <div>
          <p className="font-mono-proof text-[14px] text-[#5C6860] uppercase tracking-wider">
            Recruiter Workspace · {collegeName}
          </p>
          <h1 className="page-title mt-1">Candidate search</h1>
        </div>
        <div className="studio-desk p-6 sm:p-8 space-y-5">
          <p className="text-[16px] text-[#15201A]">
            Verified-skill candidate search, dossier strips with reason codes, and officer-approved shortlisting unlock in Phase 3.
          </p>
          <div>
            <LedgerLine label="Signed in as" value={session.name} />
            <LedgerLine label="Privacy filter" value="Consented & officer-approved only" highlight="leaf" />
          </div>
          <a href="/styleguide" className="btn-emerald">
            Inspect Dossier Strip in UI Kit
          </a>
        </div>
      </div>
    </WorkspaceShell>
  );
}
