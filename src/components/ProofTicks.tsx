"use client";

import type { SkillState } from "@/lib/proof/engine";

const TICK_COLOR: Record<SkillState, string> = {
  claimed: "bg-[#C8C2B3]",
  observed: "bg-[#C27824]",
  evidence_linked: "bg-[#1E3A8A]",
  verified: "bg-[#10B981]",
  expired: "bg-[#E11D48]",
};

export function ProofTicks({
  confidence,
  state,
  showExpiredStrike = false,
}: {
  confidence: number;
  state: SkillState;
  showExpiredStrike?: boolean;
}) {
  const filledCount = Math.max(0, Math.min(10, Math.round(confidence * 10)));
  const activeColor = TICK_COLOR[state];

  return (
    <div
      className="inline-flex items-center gap-2.5"
      aria-label={`Confidence ${Math.round(confidence * 100)} percent`}
    >
      <div className="inline-flex items-end gap-1" aria-hidden="true">
        {Array.from({ length: 10 }, (_, idx) => {
          const filled = idx < filledCount;
          return (
            <span
              key={idx}
              className={`block w-[4px] h-[16px] rounded-xs transition-colors duration-200 ${
                filled ? activeColor : "bg-[#E5E0D5]"
              }`}
            />
          );
        })}
      </div>
      <span
        className={`font-mono-proof text-[14px] font-semibold text-[#15201A] ${
          showExpiredStrike && state === "expired" ? "line-through text-rose-700" : ""
        }`}
      >
        {confidence.toFixed(2)}
      </span>
    </div>
  );
}
