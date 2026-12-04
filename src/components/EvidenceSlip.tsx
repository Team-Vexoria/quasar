"use client";

import { ExternalLink } from "lucide-react";
import type { ContributionRecord } from "@/lib/proof/engine";

const TYPE_LABEL: Record<string, string> = {
  github: "GITHUB",
  leetcode: "LEETCODE",
  assessment: "TEST",
  certificate: "CERTIFICATE",
  mentor: "MENTOR",
  walkthrough: "WALKTHROUGH",
  competition: "COMPETITION",
  lab: "LAB",
  internship: "INTERNSHIP",
};

export function EvidenceSlip({
  item,
  sourceUrl,
  animateIn = false,
}: {
  item: ContributionRecord;
  sourceUrl?: string | null;
  animateIn?: boolean;
}) {
  const formattedDate = new Date(item.capturedAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const leftBorder =
    item.strength === "strong" ? "border-l-[#10B981]" : "border-l-[#C27824]";

  return (
    <div
      className={`studio-card border-l-4 ${leftBorder} px-4 py-3.5 hover:border-[#1E4D3B]/40 transition-colors ${
        animateIn ? "animate-archetype-fade" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-proof text-[14px] font-bold tracking-wide text-[#1E4D3B]">
          {TYPE_LABEL[item.type] ?? item.type.toUpperCase()}
        </span>
        <span className="font-mono-proof text-[14px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          +{item.effectiveConfidence.toFixed(2)}
        </span>
      </div>
      <p className="mt-1.5 text-[16px] font-medium text-[#15201A]">{item.label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4 text-[14px] text-[#5C6860]">
        <span className="font-mono-proof">{formattedDate}</span>
        <span>{item.strength === "strong" ? "Strong source" : "Supporting signal"}</span>
        {item.stale && <span className="text-rose-700 font-semibold">Expired</span>}
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#1E4D3B] hover:text-[#C27824] transition-colors"
          >
            <span>Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
