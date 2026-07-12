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

export default function BudgetHealthScore({
  dailyLimit,
  totalRemaining,
  daysLeft,
  savingsGoal,
}: BudgetHealthScoreProps) {
  // Calculate spending ratio: how fast you are spending relative to what is expected.
  // Expected remaining = dailyLimit * daysLeft + savingsGoal
  // If totalRemaining >= expected, you are under budget (ratio < 1)
  // If totalRemaining < expected, you are over budget (ratio > 1)
  const expectedRemaining = dailyLimit * daysLeft + savingsGoal;

  let spendingRatio: number;
  if (expectedRemaining <= 0) {
    // Edge case: no budget expected
    spendingRatio = totalRemaining <= 0 ? 1.5 : 0.5;
  } else {
    // Ratio of how much has been over-spent relative to expectation
    // If remaining == expected, ratio = 1 (on track)
    // If remaining > expected, ratio < 1 (under budget)
    // If remaining < expected, ratio > 1 (over budget)
    spendingRatio = expectedRemaining > 0
      ? 1 - (totalRemaining - expectedRemaining) / expectedRemaining
      : 1;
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
