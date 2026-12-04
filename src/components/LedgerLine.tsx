"use client";

import type { ReactNode } from "react";

export function LedgerLine({
  label,
  value,
  highlight = "default",
  onClick,
}: {
  label: ReactNode;
  value: ReactNode;
  highlight?: "default" | "chilli" | "leaf" | "marigold";
  onClick?: () => void;
}) {
  const valueTone =
    highlight === "chilli"
      ? "text-rose-700 font-semibold"
      : highlight === "leaf"
        ? "text-emerald-700 font-semibold"
        : highlight === "marigold"
          ? "text-[#C27824] font-semibold"
          : "text-[#15201A] font-medium";

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`w-full text-left flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-x-4 gap-y-1 py-3 border-b border-[#E5E0D5] last:border-b-0 ${
        onClick ? "hover:bg-[#F5F6FA] px-3 -mx-3 rounded-xl cursor-pointer transition-colors" : ""
      }`}
    >
      <span className="text-[16px] text-[#15201A] shrink-0">{label}</span>
      <span className={`font-mono-proof text-[15px] ${valueTone} sm:text-right`}>{value}</span>
    </Wrapper>
  );
}
