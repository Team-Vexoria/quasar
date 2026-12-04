"use client";

export interface SeasonEvent {
  id: string;
  company: string;
  title: string;
  dayOffset: number;
  timeLabel: string;
  clash?: boolean;
}

export function SeasonStrip({
  events,
  clashSentence,
}: {
  events: SeasonEvent[];
  clashSentence?: string;
}) {
  const companies = Array.from(new Set(events.map((e) => e.company)));
  const laneHeight = 46;
  const headerHeight = 28;
  const width = 760;
  const labelWidth = 155;
  const chartWidth = width - labelWidth - 20;
  const totalHeight = headerHeight + Math.max(1, companies.length) * laneHeight + 16;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-2xl border border-[#DDE1EC] bg-white p-4 shadow-xs">
        <svg
          viewBox={`0 0 ${width} ${totalHeight}`}
          className="w-full min-w-[600px] h-auto"
          role="img"
          aria-label="Placement season timeline"
        >
          {[0, 7, 14, 21, 28].map((weekDay, idx) => {
            const x = labelWidth + (weekDay / 35) * chartWidth;
            return (
              <g key={weekDay}>
                <line x1={x} y1={headerHeight} x2={x} y2={totalHeight - 8} stroke="#E5E0D5" strokeWidth="1" />
                <text x={x + 4} y={18} fill="#5C6860" fontSize="14" fontFamily="monospace">
                  Wk {idx + 1}
                </text>
              </g>
            );
          })}

          {companies.map((company, rowIdx) => {
            const y = headerHeight + rowIdx * laneHeight;
            const rowEvents = events.filter((e) => e.company === company);
            return (
              <g key={company}>
                <line x1={0} y1={y + laneHeight} x2={width} y2={y + laneHeight} stroke="#E5E0D5" strokeWidth="1" />
                <text x={6} y={y + 28} fill="#15201A" fontSize="14" fontWeight="600">
                  {company}
                </text>
                {rowEvents.map((ev) => {
                  const x = labelWidth + (Math.min(33, Math.max(0, ev.dayOffset)) / 35) * chartWidth;
                  return (
                    <g key={ev.id}>
                      <rect
                        x={x}
                        y={y + 12}
                        width={18}
                        height={22}
                        rx={6}
                        fill={ev.clash ? "#E11D48" : "#1E4D3B"}
                      />
                      <text x={x + 24} y={y + 27} fill={ev.clash ? "#E11D48" : "#15201A"} fontSize="14" fontFamily="monospace">
                        {ev.timeLabel}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
      {clashSentence && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-[15px] text-rose-700 font-semibold">
          {clashSentence}
        </div>
      )}
    </div>
  );
}
