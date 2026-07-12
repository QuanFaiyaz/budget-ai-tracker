"use client";

import type { BudgetSession } from "@/app/types/budget";
import {
  centsToDisplay,
  calculateDailyLimit,
  getEffectiveSavingsGoalMode,
} from "@/app/lib/calculator";
import AnimatedNumber from "@/app/components/AnimatedNumber";
import ProgressRing from "@/app/components/ProgressRing";
import BudgetHealthScore from "@/app/components/BudgetHealthScore";

interface DailyLimitDisplayProps {
  session: BudgetSession;
}

export default function DailyLimitDisplay({ session }: DailyLimitDisplayProps) {
  const { totalRemaining, savingsGoal, endDate, currency } = session;

  // Use centralized helper for mode inference (handles backward compat)
  const effectiveMode = getEffectiveSavingsGoalMode(session);
  const savingsGoalForCalc = effectiveMode === "target_amount" ? savingsGoal : 0;
  const dailyLimit = calculateDailyLimit(totalRemaining, endDate, savingsGoalForCalc);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(endDate);
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const diffMs = endDay.getTime() - today.getTime();
  const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  // Calculate budget consumption percentage
  // Use initialBudget if available for accurate calculation, otherwise fall back to heuristic
  const spendable = Math.max(0, totalRemaining - savingsGoalForCalc);
  let budgetConsumedPercent: number;

  if (session.initialBudget && session.initialBudget > 0) {
    // Accurate calculation using stored initial budget
    const initialSpendable = Math.max(0, session.initialBudget - savingsGoalForCalc);
    budgetConsumedPercent =
      initialSpendable > 0
        ? ((initialSpendable - spendable) / initialSpendable) * 100
        : 0;
  } else {
    // Fallback heuristic for sessions created before initialBudget was tracked
    const totalPeriodDays = daysLeft > 0 ? Math.max(daysLeft, 1) : 30;
    const totalSpendableBudget = spendable + dailyLimit * (totalPeriodDays - daysLeft);
    budgetConsumedPercent =
      totalSpendableBudget > 0
        ? ((totalSpendableBudget - spendable) / totalSpendableBudget) * 100
        : 0;
  }

  // Clamp between 0 and 100
  budgetConsumedPercent = Math.max(0, Math.min(100, budgetConsumedPercent));

  // Days remaining progress - show how far into the period we are
  // Approximate total period based on a 30-day cycle (common budgeting period)
  const totalPeriodForDays = daysLeft > 0 ? Math.max(daysLeft, 1) : 30;
  const estimatedTotalDays = Math.max(daysLeft + Math.round(totalPeriodForDays * 0.5), daysLeft + 1);
  const daysElapsed = Math.max(0, estimatedTotalDays - daysLeft);
  const daysProgressPercent =
    estimatedTotalDays > 0
      ? Math.min((daysElapsed / estimatedTotalDays) * 100, 100)
      : 0;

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

      {/* Main daily limit card with glassmorphism */}
      <div className="glass-card p-6 text-center">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-8">
          {/* Progress Ring */}
          <ProgressRing
            percentage={budgetConsumedPercent}
            size={110}
            strokeWidth={8}
            label="spent"
          />

          {/* Daily limit display */}
          <div className="flex flex-col items-center sm:items-start">
            <p className="text-sm font-medium text-foreground/60 uppercase tracking-wide">
              Your Daily Limit
            </p>
            <div
              className="mt-2 text-4xl font-bold text-foreground sm:text-5xl"
              aria-live="polite"
              aria-label={`Daily spending limit: ${centsToDisplay(dailyLimit, currency)}`}
            >
              <AnimatedNumber value={dailyLimit} currency={currency} />
            </div>
            <p className="mt-2 text-sm text-foreground/50">
              {daysLeft === 0
                ? "Budget period has ended"
                : `${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`}
            </p>
          </div>
        </div>

        {/* Days remaining progress bar */}
        <div className="mt-5 w-full">
          <div className="flex items-center justify-between text-xs text-foreground/50 mb-1.5">
            <span>{daysElapsed} days elapsed</span>
            <span>{daysLeft} days left</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-foreground/10"
            role="progressbar"
            aria-valuenow={Math.round(daysProgressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Days elapsed: ${daysElapsed} of ${estimatedTotalDays}`}
          >
            <div
              className="h-full rounded-full bg-accent-blue transition-all duration-500"
              style={{ width: `${daysProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats grid with glassmorphism */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="glass-card p-4">
          <p className="text-xs font-medium text-foreground/60 uppercase tracking-wide">
            Total Remaining
          </p>
          <div className="mt-1 text-xl font-semibold text-foreground">
            <AnimatedNumber value={totalRemaining} currency={currency} />
          </div>
        </div>
        <div className="glass-card p-4">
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

      {/* Budget Health Score */}
      <BudgetHealthScore
        dailyLimit={dailyLimit}
        totalRemaining={totalRemaining}
        daysLeft={daysLeft}
        savingsGoal={savingsGoalForCalc}
        initialBudget={session.initialBudget}
        startDate={session.startDate}
        endDate={session.endDate}
      />
    </section>
  );
}
