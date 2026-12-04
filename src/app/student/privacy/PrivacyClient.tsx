"use client";

import { useState } from "react";
import { LedgerLine } from "@/components/LedgerLine";
import { WhyDrawer, type WhyDrawerData } from "@/components/WhyDrawer";

interface ConsentItem {
  purpose: string;
  granted: boolean;
  noticeVersion: string;
}

interface GitHubEvidenceItem {
  id: string;
  skillId: string;
  label: string;
}

export function PrivacyClient({
  consents: initConsents,
  githubItems,
  scoreItems,
  viewers,
}: {
  consents: ConsentItem[];
  githubItems: GitHubEvidenceItem[];
  scoreItems: Array<{ skillId: string; title: string; scoreText: string }>;
  viewers: Array<{ actorId: string; action: string; date: string }>;
}) {
  const [consents, setConsents] = useState(initConsents);
  const [showWithdrawPrompt, setShowWithdrawPrompt] = useState(false);
  const [keepIds, setKeepIds] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [drawerData, setDrawerData] = useState<WhyDrawerData | null>(null);
  const [grievanceSub, setGrievanceSub] = useState("");
  const [grievanceDetails, setGrievanceDetails] = useState("");

  async function togglePurpose(purpose: string, nextVal: boolean) {
    if (purpose === "github_reading" && !nextVal) {
      setShowWithdrawPrompt(true);
      return;
    }
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purposes: [{ purpose, granted: nextVal }] }),
    });
    if (res.ok) {
      setConsents((prev) =>
        prev.map((c) => (c.purpose === purpose ? { ...c, granted: nextVal } : c))
      );
      setStatusMsg(`Updated consent for ${purpose.replaceAll("_", " ")}.`);
    }
  }

  async function confirmWithdrawGithub() {
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        withdrawPurpose: "github_reading",
        keepEvidenceIds: keepIds,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setConsents((prev) =>
        prev.map((c) => (c.purpose === "github_reading" ? { ...c, granted: false } : c))
      );
      setShowWithdrawPrompt(false);
      setStatusMsg(
        `GitHub consent withdrawn. Recomputed ${data.recomputedSkills.length} skill(s) and recorded an audit entry.`
      );
    }
  }

  async function openWhy(skillId: string) {
    const res = await fetch(`/api/profile/skill/${encodeURIComponent(skillId)}/why`);
    if (res.ok) setDrawerData(await res.json());
  }

  async function exportData() {
    const res = await fetch("/api/privacy/export", { method: "POST" });
    if (res.ok) {
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "provena-my-data.json";
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg("Downloaded your complete DPDP data export.");
    }
  }

  async function softDelete() {
    const res = await fetch("/api/privacy/delete", { method: "POST" });
    const data = await res.json();
    if (res.ok) setStatusMsg(data.message);
  }

  async function submitGrievance(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/privacy/delete?mode=grievance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: grievanceSub, details: grievanceDetails }),
    });
    if (res.ok) {
      setGrievanceSub("");
      setGrievanceDetails("");
      setStatusMsg("Grievance ticket recorded for the college officer.");
    }
  }

  return (
    <div className="space-y-8 animate-archetype-fade">
      <div>
        <p className="font-mono-proof text-[14px] uppercase tracking-wider text-[#5C6860]">
          DPDP Act 2023 Rights
        </p>
        <h1 className="page-title mt-1">My privacy</h1>
      </div>

      {statusMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3.5 text-[15px] font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <section className="studio-desk p-6 space-y-4">
            <h2 className="section-heading">Active consents</h2>
            <div className="space-y-3">
              {consents.map((c) => (
                <div key={c.purpose} className="studio-card p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[16px] font-semibold text-[#15201A] capitalize">
                      {c.purpose.replaceAll("_", " ")}
                    </p>
                    <p className="font-mono-proof text-[14px] text-[#5C6860]">{c.noticeVersion}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePurpose(c.purpose, !c.granted)}
                    className={c.granted ? "btn-outline" : "btn-emerald"}
                  >
                    {c.granted ? "Withdraw" : "Grant"}
                  </button>
                </div>
              ))}
            </div>

            {showWithdrawPrompt && (
              <div className="rounded-2xl bg-[#F6F4EE] border border-[#C27824] p-5 space-y-4 animate-archetype-fade">
                <h3 className="text-[20px] font-bold">Withdraw GitHub consent?</h3>
                <p className="text-[15px] text-[#5C6860]">
                  Your GitHub access will be removed. Select any already-captured evidence items you want to keep; everything else is deleted and skills recompute immediately.
                </p>
                <div className="space-y-2">
                  {githubItems.map((item) => (
                    <label key={item.id} className="flex items-center gap-3 text-[15px]">
                      <input
                        type="checkbox"
                        checked={keepIds.includes(item.id)}
                        onChange={(e) =>
                          setKeepIds((prev) =>
                            e.target.checked ? [...prev, item.id] : prev.filter((x) => x !== item.id)
                          )
                        }
                        className="w-4 h-4 accent-[#1E4D3B]"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={confirmWithdrawGithub} className="btn-emerald">
                    Confirm withdrawal &amp; recompute
                  </button>
                  <button type="button" onClick={() => setShowWithdrawPrompt(false)} className="btn-outline">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="studio-desk p-6 space-y-2">
            <h2 className="section-heading mb-1">Every score on your profile</h2>
            {scoreItems.map((s) => (
              <LedgerLine
                key={s.skillId}
                label={s.title}
                value={s.scoreText}
                onClick={() => openWhy(s.skillId)}
              />
            ))}
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="studio-card p-5 space-y-3">
            <h2 className="section-heading">Data access log</h2>
            {viewers.length === 0 ? (
              <p className="text-[15px] text-[#5C6860]">No external profile views recorded.</p>
            ) : (
              viewers.map((v, i) => (
                <LedgerLine key={i} label={v.action} value={v.date} />
              ))
            )}
          </div>

          <div className="studio-card p-5 space-y-3">
            <h2 className="section-heading">Rights &amp; export</h2>
            <button type="button" onClick={exportData} className="btn-moondust w-full">
              Export all my data (JSON)
            </button>
            <button type="button" onClick={softDelete} className="btn-outline w-full text-rose-700">
              Delete account (30-day purge)
            </button>
          </div>

          <form onSubmit={submitGrievance} className="studio-card p-5 space-y-3">
            <h2 className="section-heading">Raise a data grievance</h2>
            <input
              type="text"
              required
              value={grievanceSub}
              onChange={(e) => setGrievanceSub(e.target.value)}
              placeholder="Subject"
              className="w-full min-h-[44px] px-3 bg-white border border-[#DDE1EC] rounded-xl text-[15px]"
            />
            <textarea
              rows={2}
              required
              value={grievanceDetails}
              onChange={(e) => setGrievanceDetails(e.target.value)}
              placeholder="Describe the correction or concern..."
              className="w-full p-3 bg-white border border-[#DDE1EC] rounded-xl text-[15px]"
            />
            <button type="submit" className="btn-outline w-full">
              Submit grievance
            </button>
          </form>
        </aside>
      </div>

      <WhyDrawer data={drawerData} onClose={() => setDrawerData(null)} />
    </div>
  );
}
