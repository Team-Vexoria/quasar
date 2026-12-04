"use client";

import { CheckCircle2, Clock, FileCheck2, HelpCircle, ShieldAlert } from "lucide-react";
import type { SkillState } from "@/lib/proof/engine";

const STATE_CONFIG: Record<
  SkillState,
  { label: string; badgeClass: string; dotClass?: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    label: "Verified",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500 animate-telemetry-pulse",
    Icon: CheckCircle2,
  },
  evidence_linked: {
    label: "Evidence-linked",
    badgeClass: "bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]",
    Icon: FileCheck2,
  },
  observed: {
    label: "Observed",
    badgeClass: "bg-amber-50 text-[#C27824] border-amber-200",
    Icon: Clock,
  },
  claimed: {
    label: "Claimed",
    badgeClass: "bg-[#F0EDE4] text-[#5C6860] border-dashed border-[#C8C2B3]",
    Icon: HelpCircle,
  },
  expired: {
    label: "Expired",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: ShieldAlert,
  },
};

export function Stamp({
  state,
  animateSlam = false,
  className = "",
}: {
  state: SkillState;
  animateSlam?: boolean;
  className?: string;
}) {
  const cfg = STATE_CONFIG[state];
  const Icon = cfg.Icon;
  const pop = animateSlam && state === "verified" ? "animate-stamp-pop" : "";

  return (
    <span
      aria-label={`Skill state: ${cfg.label}`}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[14px] font-semibold whitespace-nowrap ${cfg.badgeClass} ${pop} ${className}`.trim()}
    >
      {cfg.dotClass ? (
        <span className={`w-2 h-2 rounded-full ${cfg.dotClass}`} aria-hidden="true" />
      ) : (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span>{cfg.label}</span>
    </span>
  );
}
