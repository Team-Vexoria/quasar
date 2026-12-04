"use client";

import { useState } from "react";
import type { SkillState } from "@/lib/proof/engine";

export interface RibbonSegment {
  skillId: string;
  skillName: string;
  state: SkillState | "missing";
  importance: "must" | "should" | "nice";
}

const SEGMENT_FILL: Record<RibbonSegment["state"], string> = {
  verified: "bg-[#1E4D3B] text-white",
  evidence_linked: "bg-[#DBEAFE] text-[#1E3A8A]",
  observed: "bg-amber-100 text-[#C27824]",
  claimed: "bg-[#F0EDE4] text-[#5C6860] border border-dashed border-[#C8C2B3]",
  expired: "bg-rose-100 text-rose-700",
  missing: "bg-[#E7ECF5] text-[#525866]",
};

const STATE_WORD: Record<RibbonSegment["state"], string> = {
  verified: "Proved",
  evidence_linked: "Partly proved",
  observed: "Weak signal",
  claimed: "Claimed",
  expired: "Expired",
  missing: "Missing",
};

export function SkillRibbon({ segments }: { segments: RibbonSegment[] }) {
  const [active, setActive] = useState<RibbonSegment | null>(segments[0] ?? null);

  return (
    <div>
      <div
        className="flex w-full gap-1.5 p-1.5 rounded-2xl border border-[#DDE1EC] bg-[#F5F6FA]"
        role="list"
        aria-label="Required skills ribbon"
      >
        {segments.map((seg) => {
          const flexGrow = seg.importance === "must" ? 3 : seg.importance === "should" ? 2 : 1;
          return (
            <button
              key={seg.skillId}
              type="button"
              role="listitem"
              onMouseEnter={() => setActive(seg)}
              onFocus={() => setActive(seg)}
              onClick={() => setActive(seg)}
              style={{ flexGrow }}
              className={`h-7 min-w-[16px] rounded-lg px-2 text-[14px] font-semibold truncate transition-all cursor-pointer hover:opacity-90 ${SEGMENT_FILL[seg.state]}`}
              title={`${seg.skillName}: ${STATE_WORD[seg.state]}`}
            >
              <span className="sr-only">{seg.skillName}</span>
            </button>
          );
        })}
      </div>
      {active && (
        <p className="mt-2.5 text-[14px] text-[#5C6860] font-mono-proof">
          {active.skillName} — {STATE_WORD[active.state]} ({active.importance})
        </p>
      )}
    </div>
  );
}
