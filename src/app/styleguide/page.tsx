"use client";

import { useState } from "react";
import { Stamp } from "@/components/Stamp";
import { ProofTicks } from "@/components/ProofTicks";
import { EvidenceSlip } from "@/components/EvidenceSlip";
import { LedgerLine } from "@/components/LedgerLine";
import { SkillRibbon } from "@/components/SkillRibbon";
import { DossierStrip } from "@/components/DossierStrip";
import { WhyDrawer, type WhyDrawerData } from "@/components/WhyDrawer";
import { DeskTray } from "@/components/DeskTray";
import { SeasonStrip } from "@/components/SeasonStrip";
import { TerrainMosaic } from "@/components/TerrainMosaic";
import { Scorecard } from "@/components/Scorecard";
import { BRAND } from "@/lib/config/brand";

export default function StyleguidePage() {
  const [slamKey, setSlamKey] = useState(0);
  const [drawerData, setDrawerData] = useState<WhyDrawerData | null>(null);
  const [trayStatus, setTrayStatus] = useState("Pending review");

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <header className="pb-6 border-b border-[#E5E0D5] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-proof text-[14px] text-[#5C6860] uppercase tracking-wider">
            {BRAND.name} Design System · Tradeverse Light Institutional Language
          </p>
          <h1 className="page-title mt-1">Component &amp; UI Kit</h1>
        </div>
        <a href="/login" className="btn-moondust">
          Back to login
        </a>
      </header>

      <section className="studio-desk p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="section-heading">1. Five skill states &amp; proof ticks</h2>
          <button
            type="button"
            onClick={() => setSlamKey((k) => k + 1)}
            className="btn-outline"
          >
            Replay verify pop
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {(["claimed", "observed", "evidence_linked", "verified", "expired"] as const).map(
            (st, idx) => (
              <div key={`${st}-${st === "verified" ? slamKey : idx}`} className="studio-card p-4 space-y-3">
                <Stamp state={st} animateSlam={st === "verified" && slamKey > 0} />
                <ProofTicks
                  state={st}
                  confidence={st === "claimed" ? 0 : st === "observed" ? 0.2 : st === "evidence_linked" ? 0.56 : st === "verified" ? 0.84 : 0.45}
                  showExpiredStrike
                />
              </div>
            )
          )}
        </div>
      </section>

      <section className="studio-desk p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="section-heading">2. Evidence slips &amp; Why drawer</h2>
          <button
            type="button"
            onClick={() =>
              setDrawerData({
                title: "Python",
                state: "verified",
                confidence: 0.82,
                explanation:
                  "Python is Verified (confidence 0.82). GitHub code in 5 repositories contributed 0.72. Re-verify by 20 Nov 2027.",
                factors: [
                  { label: "GitHub repositories", value: "5 non-fork repos" },
                  { label: "Latest commit", value: "9 days ago" },
                  { label: "Certificate (no URL)", value: "adds 0.20" },
                ],
                contributions: [
                  {
                    evidenceId: "1",
                    type: "github",
                    strength: "strong",
                    baseConfidence: 0.72,
                    recencyFactor: 1,
                    effectiveConfidence: 0.72,
                    stale: false,
                    capturedAt: new Date().toISOString(),
                    label: "GitHub code in 5 repositories",
                  },
                ],
              })
            }
            className="btn-emerald"
          >
            Open Why drawer
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <EvidenceSlip
            item={{
              evidenceId: "demo-1",
              type: "github",
              strength: "strong",
              baseConfidence: 0.72,
              recencyFactor: 1,
              effectiveConfidence: 0.72,
              stale: false,
              capturedAt: new Date().toISOString(),
              label: "GitHub code across 5 repositories (latest commit 9 days ago)",
            }}
            sourceUrl="https://github.com/rahul-mehta-dev"
          />
          <EvidenceSlip
            item={{
              evidenceId: "demo-2",
              type: "assessment",
              strength: "strong",
              baseConfidence: 0.75,
              recencyFactor: 1,
              effectiveConfidence: 0.75,
              stale: false,
              capturedAt: new Date().toISOString(),
              label: "SQL 10-question verification test (80%)",
            }}
          />
        </div>
      </section>

      <section className="studio-desk p-6 sm:p-8 space-y-6">
        <h2 className="section-heading">3. Ledger lines, Skill ribbon &amp; Dossier strip</h2>
        <div>
          <LedgerLine label="12 Dec — Infosys Technologies" value="Not eligible: active backlogs must be 0, you have 1" highlight="chilli" />
          <LedgerLine label="17 Dec — TCS Digital" value="Eligible (Rule v3)" highlight="leaf" />
        </div>
        <SkillRibbon
          segments={[
            { skillId: "python", skillName: "Python", state: "verified", importance: "must" },
            { skillId: "sql", skillName: "SQL", state: "claimed", importance: "must" },
            { skillId: "docker", skillName: "Docker", state: "missing", importance: "should" },
            { skillId: "rest-apis", skillName: "REST APIs", state: "evidence_linked", importance: "should" },
            { skillId: "communication", skillName: "Communication", state: "observed", importance: "nice" },
          ]}
        />
        <DossierStrip
          name="Ananya Joshi"
          summary="CSE 2027 · CGPA 8.7 · Matches 5 of 5 required skills."
          selected
          reasonCodes={[
            { label: "Python: Verified, 4 repos", skillId: "python" },
            { label: "SQL: Verified by test, 84%", skillId: "sql" },
            { label: "Docker: Verified, Dockerfile in 2 repos", skillId: "docker" },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="section-heading">4. Officer approval tray ({trayStatus})</h2>
        <DeskTray
          item={{
            id: "demo-tray",
            agentName: "Eligibility Agent",
            kind: "eligibility",
            title: "Mark 64 students as eligible for Infosys Systems Engineer",
            ruleVersion: "Rule v3",
            proposalLines: [
              { label: "Drive", value: "Infosys — Systems Engineer" },
              { label: "Eligible count", value: "64 of 120 students" },
              { label: "Blocked by backlogs", value: "18 students" },
            ],
            evidenceLines: [
              { label: "CGPA threshold", value: ">= 6.5" },
              { label: "Active backlogs", value: "<= 0" },
              { label: "Branches", value: "CSE, IT, ECE" },
            ],
          }}
          onApprove={() => setTrayStatus("Approved")}
          onReject={() => setTrayStatus("Rejected with note")}
          onEdit={() => setTrayStatus("Edited")}
        />
      </section>

      <section className="studio-desk p-6 sm:p-8 space-y-6">
        <h2 className="section-heading">5. Terrain mosaic &amp; Season strip</h2>
        <TerrainMosaic
          tiles={[
            { skillId: "python", skillName: "Python", verifiedCount: 84, totalStudents: 120 },
            { skillId: "sql", skillName: "SQL", verifiedCount: 30, totalStudents: 120 },
            { skillId: "docker", skillName: "Docker", verifiedCount: 12, totalStudents: 120 },
            { skillId: "dsa", skillName: "Data Structures", verifiedCount: 68, totalStudents: 120 },
          ]}
        />
        <SeasonStrip
          events={[
            { id: "1", company: "Infosys", title: "Systems Engineer", dayOffset: 6, timeLabel: "10:00", clash: true },
            { id: "2", company: "TCS Digital", title: "Online Test", dayOffset: 6, timeLabel: "10:30", clash: true },
            { id: "3", company: "Razorpay", title: "Backend", dayOffset: 16, timeLabel: "14:00" },
          ]}
          clashSentence="Two tests overlap on 12 Dec, 10:00 to 11:30, and 24 students are eligible for both."
        />
      </section>

      <section className="space-y-4">
        <h2 className="section-heading">6. Mock drive scorecard</h2>
        <Scorecard
          data={{
            role: "Backend Developer",
            aptitude: { score: 21, max: 30 },
            machine: { score: 12, max: 20 },
            interview: { score: 14, max: 25 },
            lostByTopic: [
              { topic: "SQL", lost: 6, outOf: 8 },
              { topic: "Graphs", lost: 4, outOf: 10 },
            ],
            remark: "Weak in SQL and problem solving. Add two SQL index exercises before Infosys.",
            previousTotal: 41,
          }}
        />
      </section>

      <WhyDrawer data={drawerData} onClose={() => setDrawerData(null)} />
    </div>
  );
}
