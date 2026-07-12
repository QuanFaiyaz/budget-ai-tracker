"use client";

type HealthCategory = "Great" | "On Track" | "At Risk" | "Over Budget";

interface BudgetHealthScoreProps {
  /** Daily limit in cents (what you should spend per day) */
  dailyLimit: number;
  /** Total remaining budget in cents */
  totalRemaining: number;
  /** Days left in budget period */
  daysLeft: number;
  /** Savings goal in cents */
  savingsGoal: number;
  /** Original budget at creation time in cents */
  initialBudget?: number;
  /** Start date of the budget period (YYYY-MM-DD) */
  startDate?: string;
  /** End date of the budget period (YYYY-MM-DD) */
  endDate?: string;
}

function getHealthCategory(spendingRatio: number): HealthCategory {
  if (spendingRatio < 0.8) return "Great";
  if (spendingRatio <= 1.0) return "On Track";
  if (spendingRatio <= 1.2) return "At Risk";
  return "Over Budget";
}

function getHealthColor(category: HealthCategory): string {
  switch (category) {
    case "Great":
      return "text-accent-green";
    case "On Track":
      return "text-accent-blue";
    case "At Risk":
      return "text-accent-yellow";
    case "Over Budget":
      return "text-accent-red";
  }
}

function getHealthBgColor(category: HealthCategory): string {
  switch (category) {
    case "Great":
      return "bg-accent-green/10";
    case "On Track":
      return "bg-accent-blue/10";
    case "At Risk":
      return "bg-accent-yellow/10";
    case "Over Budget":
      return "bg-accent-red/10";
  }
}

function HealthIcon({ category }: { category: HealthCategory }) {
  const iconClass = `h-5 w-5 ${getHealthColor(category)} pulse-gentle`;

  switch (category) {
    case "Great":
      return (
        <svg
          className={iconClass}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      );
    case "On Track":
      return (
        <svg
          className={iconClass}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      );
    case "At Risk":
      return (
        <svg
          className={iconClass}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      );
    case "Over Budget":
      return (
        <svg
          className={iconClass}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      );
  }
}

/**
 * Calculates the number of days between two date strings (YYYY-MM-DD).
 */
function daysBetween(startStr: string, endStr: string): number {
  const start = new Date(startStr);
  const end = new Date(endStr);
  const startDay = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const diffMs = endDay.getTime() - startDay.getTime();
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export default function BudgetHealthScore({
  dailyLimit,
  totalRemaining,
  daysLeft,
  savingsGoal,
  initialBudget,
  startDate,
  endDate,
}: BudgetHealthScoreProps) {
  let spendingRatio: number;

  if (initialBudget && initialBudget > 0 && startDate && endDate) {
    // Accurate calculation using the original budget and full period
    const totalPeriodDays = daysBetween(startDate, endDate);
    const daysElapsed = totalPeriodDays - daysLeft;

    // How much should have been spent per day (excluding savings)
    const spendableBudget = Math.max(0, initialBudget - savingsGoal);
    const originalDailyBudget = spendableBudget / totalPeriodDays;

    // Expected amount spent by now
    const expectedSpent = originalDailyBudget * daysElapsed;

    // Actual amount spent
    const actualSpent = initialBudget - totalRemaining;

    if (expectedSpent <= 0) {
      // No time has elapsed yet or edge case
      spendingRatio = actualSpent > 0 ? 1.5 : 0.5;
    } else {
      // Ratio: actualSpent / expectedSpent
      // 1.0 means on track, < 1.0 means under budget, > 1.0 means over budget
      spendingRatio = actualSpent / expectedSpent;
    }
  } else {
    // Fallback for sessions without initialBudget or startDate (backward compat)
    // Use a simple comparison: if totalRemaining < savingsGoal, clearly over budget
    // Otherwise estimate based on dailyLimit and daysLeft
    const expectedRemaining = dailyLimit * daysLeft + savingsGoal;

    if (expectedRemaining <= 0) {
      spendingRatio = totalRemaining <= 0 ? 1.5 : 0.5;
    } else {
      // If remaining matches expected, ratio = 1.0
      // If remaining is less than expected, we spent more than planned
      const deficit = expectedRemaining - totalRemaining;
      spendingRatio = 1 + deficit / expectedRemaining;
    }
  }

  const category = getHealthCategory(spendingRatio);
  const colorClass = getHealthColor(category);
  const bgClass = getHealthBgColor(category);

  return (
    <div
      className={`glass-card flex items-center gap-3 p-4 ${bgClass}`}
      role="status"
      aria-label={`Budget health: ${category}`}
    >
      <HealthIcon category={category} />
      <div className="flex-1">
        <p className={`text-sm font-semibold ${colorClass}`}>{category}</p>
        <p className="text-xs text-foreground/60">
          {category === "Great" && "You are well under budget"}
          {category === "On Track" && "Spending is on target"}
          {category === "At Risk" && "Spending faster than expected"}
          {category === "Over Budget" && "Budget is exceeded"}
        </p>
      </div>
    </div>
  );
}
