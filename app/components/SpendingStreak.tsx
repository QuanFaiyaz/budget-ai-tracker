"use client";

import type { DailySpendingRecord } from "@/app/types/budget";

interface SpendingStreakProps {
  dailySpending: DailySpendingRecord[];
}

function calculateStreak(records: DailySpendingRecord[]): number {
  if (records.length === 0) return 0;

  // Sort records by date descending
  const sorted = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  // Check if the most recent record is today or yesterday
  const mostRecentDate = sorted[0].date;
  const mostRecent = new Date(mostRecentDate);
  const todayDate = new Date(todayStr);
  const daysDiff = Math.floor(
    (todayDate.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24)
  );

  // If the most recent record is more than 1 day old, streak is 0
  if (daysDiff > 1) return 0;

  // Count consecutive days where spending was within limit
  for (let i = 0; i < sorted.length; i++) {
    const record = sorted[i];
    if (record.totalSpentCents <= record.dailyLimitCents) {
      streak++;
    } else {
      break;
    }

    // Check if the next record is the consecutive previous day
    if (i < sorted.length - 1) {
      const currentDate = new Date(sorted[i].date);
      const nextDate = new Date(sorted[i + 1].date);
      const gap = Math.floor(
        (currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (gap > 1) break;
    }
  }

  return streak;
}

export default function SpendingStreak({
  dailySpending,
}: SpendingStreakProps) {
  const streak = calculateStreak(dailySpending);

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-3">
        {/* Flame/star icon */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            streak > 0
              ? "bg-accent-yellow/10 text-accent-yellow"
              : "bg-foreground/5 text-foreground/30"
          }`}
          aria-hidden="true"
        >
          {streak > 0 ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              strokeWidth="0"
            >
              <path d="M12 2c.5 2.5 2.5 4 4 5.5 2 2 3 4.5 3 7 0 4.5-3.5 8-7 8s-7-3.5-7-8c0-2 .5-3.5 1.5-5C8 7.5 9 6 9.5 4c.5-2 1.5-2 2.5-2z" />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          )}
        </div>

        {/* Streak info */}
        <div className="flex-1">
          {streak > 0 ? (
            <>
              <p className="text-sm font-semibold text-foreground">
                <span className="text-lg">{streak}</span> day
                {streak !== 1 ? "s" : ""} streak
              </p>
              <p className="text-xs text-foreground/50">
                {streak >= 7
                  ? "Amazing discipline! Keep it going!"
                  : streak >= 3
                    ? "Great job staying on budget!"
                    : "Building momentum!"}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-foreground">
                No active streak
              </p>
              <p className="text-xs text-foreground/50">
                Stay within your daily limit to start a streak!
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
