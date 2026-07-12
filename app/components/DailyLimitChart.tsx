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

  // Chart dimensions
  const chartWidth = 400;
  const chartHeight = 160;
  const paddingTop = 16;
  const paddingBottom = 28;
  const paddingLeft = 8;
  const paddingRight = 8;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  // Find the max value for scaling (ensure some headroom, floor of 1 to prevent NaN)
  const maxValue =
    Math.max(
      ...recentRecords.map((r) =>
        Math.max(r.totalSpentCents, r.dailyLimitCents)
      ),
      1
    ) * 1.1;

  // Calculate positions for each data point
  const points = recentRecords.map((record, index) => {
    const x =
      paddingLeft +
      (recentRecords.length > 1
        ? (index / (recentRecords.length - 1)) * plotWidth
        : plotWidth / 2);
    const y =
      paddingTop + plotHeight - (record.totalSpentCents / maxValue) * plotHeight;
    const limitY =
      paddingTop +
      plotHeight -
      (record.dailyLimitCents / maxValue) * plotHeight;
    const isOverLimit = record.totalSpentCents > record.dailyLimitCents;
    return { x, y, limitY, isOverLimit, record };
  });

  // Build paths only when we have at least 2 points (single point renders dot only)
  const hasMultiplePoints = points.length >= 2;

  // Build the spending line path
  const spendingLinePath = hasMultiplePoints
    ? points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
    : "";

  // Build the limit reference line path (dashed)
  const limitLinePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.limitY}`)
    .join(" ");

  // Build the area fill below the spending line
  const areaPath = hasMultiplePoints
    ? `${spendingLinePath} L ${points[points.length - 1].x} ${paddingTop + plotHeight} L ${points[0].x} ${paddingTop + plotHeight} Z`
    : "";

  // Build colored line segments between points
  const lineSegments: Array<{
    d: string;
    isOverLimit: boolean;
    key: string;
  }> = [];
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    // A segment is colored based on the starting point to avoid forward-bleeding
    const segmentOver = from.isOverLimit;
    lineSegments.push({
      d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`,
      isOverLimit: segmentOver,
      key: `seg-${i}`,
    });
  }

  // Format date label from "YYYY-MM-DD" string without Date construction
  // to avoid timezone-related hydration mismatches between server and client
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const formatDateLabel = (dateStr: string): string => {
    const parts = dateStr.split("-");
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${monthNames[monthIndex]} ${day}`;
  };

  // Determine which labels to show to avoid crowding
  const labelInterval = recentRecords.length > 7 ? 3 : recentRecords.length > 4 ? 2 : 1;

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
        aria-label={`Line chart showing daily spending for the last ${recentRecords.length} days`}
      >
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-32 sm:h-40"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Subtle horizontal grid lines */}
          {[0.25, 0.5, 0.75].map((fraction) => {
            const gy = paddingTop + plotHeight * (1 - fraction);
            return (
              <line
                key={`grid-${fraction}`}
                x1={paddingLeft}
                x2={paddingLeft + plotWidth}
                y1={gy}
                y2={gy}
                stroke="currentColor"
                strokeOpacity={0.06}
                strokeWidth={0.5}
              />
            );
          })}

          {/* Area fill below spending line (subtle, only with 2+ points) */}
          {hasMultiplePoints && (
            <path
              d={areaPath}
              fill="currentColor"
              fillOpacity={0.04}
            />
          )}

          {/* Daily limit reference line (dashed) */}
          <path
            d={limitLinePath}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.25}
            strokeWidth={1.2}
            strokeDasharray="6,4"
          />

          {/* Colored line segments */}
          {lineSegments.map((seg) => (
            <path
              key={seg.key}
              d={seg.d}
              fill="none"
              className={
                seg.isOverLimit
                  ? "stroke-accent-red"
                  : "stroke-accent-green"
              }
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Data point dots */}
          {points.map((p) => (
            <circle
              key={`dot-${p.record.date}`}
              cx={p.x}
              cy={p.y}
              r={3}
              className={
                p.isOverLimit
                  ? "fill-accent-red"
                  : "fill-accent-green"
              }
            />
          ))}

          {/* X-axis date labels */}
          {points.map((p, i) => {
            // Show first, last, and every labelInterval-th label
            // Skip interval labels that fall within 1 index of the last label to prevent overlap
            const isFirst = i === 0;
            const isLast = i === points.length - 1;
            const isInterval = i % labelInterval === 0;
            const tooCloseToLast =
              !isFirst && !isLast && i >= points.length - 2;
            const showLabel = isFirst || isLast || (isInterval && !tooCloseToLast);
            if (!showLabel) return null;
            return (
              <text
                key={`label-${p.record.date}`}
                x={p.x}
                y={chartHeight - 4}
                textAnchor="middle"
                fill="currentColor"
                fillOpacity={0.4}
                fontSize={9}
                fontFamily="sans-serif"
              >
                {formatDateLabel(p.record.date)}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between mt-2 gap-2">
        <div className="flex items-center gap-3 text-xs text-foreground/50">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-accent-green" />
            Under limit
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-accent-red" />
            Over limit
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 border-t border-dashed border-foreground/30" />
            Daily limit
          </span>
        </div>
        <span className="text-xs text-foreground/40">
          Last {recentRecords.length} day{recentRecords.length === 1 ? "" : "s"}
        </span>
      </div>
    </section>
  );
}
