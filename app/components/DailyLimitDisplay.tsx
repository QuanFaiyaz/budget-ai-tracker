"use client";

import type { BudgetSession } from "@/app/types/budget";
import {
  centsToDisplay,
  calculateDailyLimit,
} from "@/app/lib/calculator";

interface DailyLimitDisplayProps {
  session: BudgetSession;
}

export default function DailyLimitDisplay({ session }: DailyLimitDisplayProps) {
  const { totalRemaining, savingsGoal, endDate, currency, savingsGoalMode } = session;

  // When mode is 'target_amount' (or undefined for backward compat with existing data that has savingsGoal > 0),
  // subtract savings goal from spendable amount
  const effectiveMode = savingsGoalMode ?? (savingsGoal > 0 ? "target_amount" : "spend_to_zero");
  const savingsGoalForCalc = effectiveMode === "target_amount" ? savingsGoal : 0;
  const dailyLimit = calculateDailyLimit(totalRemaining, endDate, savingsGoalForCalc);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(endDate);
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const diffMs = endDay.getTime() - today.getTime();
  const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  return (
    <section aria-labelledby="daily-limit-heading" className="space-y-4">
      <header>
        <h2
          id="daily-limit-heading"
          className="text-lg font-semibold text-foreground"
        >
          Daily Budget Overview
        </h2>
      </header>

      <div className="rounded-xl border border-foreground/10 bg-foreground/5 p-6 text-center">
        <p className="text-sm font-medium text-foreground/60 uppercase tracking-wide">
          Your Daily Limit
        </p>
        <p
          className="mt-2 text-4xl font-bold text-foreground sm:text-5xl"
          aria-live="polite"
          aria-label={`Daily spending limit: ${centsToDisplay(dailyLimit, currency)}`}
        >
          {centsToDisplay(dailyLimit, currency)}
        </p>
        <p className="mt-2 text-sm text-foreground/50">
          {daysLeft === 0
            ? "Budget period has ended"
            : `${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-foreground/10 p-4">
          <p className="text-xs font-medium text-foreground/60 uppercase tracking-wide">
            Total Remaining
          </p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {centsToDisplay(totalRemaining, currency)}
          </p>
        </div>
        <div className="rounded-lg border border-foreground/10 p-4">
          <p className="text-xs font-medium text-foreground/60 uppercase tracking-wide">
            Savings Goal
          </p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {effectiveMode === "spend_to_zero" ? (
              <span className="text-foreground/70">Spend to Zero</span>
            ) : (
              centsToDisplay(savingsGoal, currency)
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
