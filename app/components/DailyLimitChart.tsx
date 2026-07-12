"use client";

import type { DailySpendingRecord } from "@/app/types/budget";

interface DailyLimitChartProps {
  dailySpending: DailySpendingRecord[];
}

export default function DailyLimitChart({
  dailySpending,
}: DailyLimitChartProps) {
  // Get the last 14 days of records, sorted by date ascending
  const recentRecords = [...dailySpending]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  if (recentRecords.length === 0) {
    return (
      <section aria-labelledby="daily-chart-heading" className="glass-card p-4">
        <h3
          id="daily-chart-heading"
          className="text-sm font-medium text-foreground/60 uppercase tracking-wide mb-3"
        >
          Daily Spending Trend
        </h3>
        <p className="text-sm text-foreground/50 text-center py-4">
          No spending data yet. Start logging expenses to see your daily trend
          chart.
        </p>
      </section>
    );
  }

  // Find the max value for scaling
  const maxValue = Math.max(
    ...recentRecords.map((r) =>
      Math.max(r.totalSpentCents, r.dailyLimitCents)
    ),
    1
  );

  const chartHeight = 80;
  const barWidth = 100 / recentRecords.length;
  const barGap = barWidth * 0.2;
  const effectiveBarWidth = barWidth - barGap;

  return (
    <section aria-labelledby="daily-chart-heading" className="glass-card p-4">
      <h3
        id="daily-chart-heading"
        className="text-sm font-medium text-foreground/60 uppercase tracking-wide mb-3"
      >
        Daily Spending Trend
      </h3>
      <div
        role="img"
        aria-label={`Bar chart showing daily spending for the last ${recentRecords.length} days`}
      >
        <svg
          viewBox={`0 0 100 ${chartHeight}`}
          className="w-full h-20"
          preserveAspectRatio="none"
        >
          {/* Limit line indicator */}
          {recentRecords.map((record, index) => {
            const limitHeight =
              (record.dailyLimitCents / maxValue) * (chartHeight - 4);
            const x = index * barWidth + barGap / 2;
            const y = chartHeight - limitHeight;

            return (
              <line
                key={`limit-${record.date}`}
                x1={x}
                x2={x + effectiveBarWidth}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeOpacity={0.2}
                strokeWidth={0.5}
                strokeDasharray="1,1"
              />
            );
          })}
          {/* Spending bars */}
          {recentRecords.map((record, index) => {
            const barHeight =
              (record.totalSpentCents / maxValue) * (chartHeight - 4);
            const x = index * barWidth + barGap / 2;
            const y = chartHeight - barHeight;
            const isOverLimit =
              record.totalSpentCents > record.dailyLimitCents;

            return (
              <rect
                key={record.date}
                x={x}
                y={y}
                width={effectiveBarWidth}
                height={barHeight}
                rx={0.5}
                className={
                  isOverLimit
                    ? "fill-accent-red/80"
                    : "fill-accent-green/80"
                }
              />
            );
          })}
        </svg>
      </div>
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-3 text-xs text-foreground/50">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-accent-green/80" />
            Under limit
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-accent-red/80" />
            Over limit
          </span>
        </div>
        <span className="text-xs text-foreground/40">
          Last {recentRecords.length} day{recentRecords.length === 1 ? "" : "s"}
        </span>
      </div>
    </section>
  );
}
