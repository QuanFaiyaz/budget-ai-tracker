import type { BudgetSession, Currency, IncomeAllocationResult, SavingsGoalMode } from "@/app/types/budget";

/**
 * Returns the currency symbol for the given currency code.
 */
export function getCurrencySymbol(currency: Currency): string {
  return currency === "USD" ? "$" : "\u20B1";
}

/**
 * Formats an integer amount in cents/centavos to a display string
 * with the appropriate currency symbol.
 * Example: 1000 cents with USD -> "$10.00"
 * Example: 1000 centavos with PHP -> "₱10.00"
 */
export function centsToDisplay(cents: number, currency: Currency): string {
  const symbol = getCurrencySymbol(currency);
  const isNegative = cents < 0;
  const absCents = Math.abs(cents);
  const wholePart = Math.floor(absCents / 100);
  const fractionalPart = absCents % 100;
  const formatted = `${symbol}${wholePart}.${String(fractionalPart).padStart(2, "0")}`;
  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Parses a user input string (e.g., "10.50" or "10") to cents as an integer.
 * Strips any non-numeric characters except the decimal point.
 * Only the first decimal point is recognized; additional dots are discarded.
 * Returns 0 for invalid inputs.
 */
export function displayToCents(display: string): number {
  const cleaned = display.replace(/[^0-9.]/g, "");
  if (!cleaned) {
    return 0;
  }

  // Only use the first dot occurrence; discard anything after subsequent dots
  const firstDotIndex = cleaned.indexOf(".");
  let sanitized: string;
  if (firstDotIndex === -1) {
    sanitized = cleaned;
  } else {
    const beforeDot = cleaned.slice(0, firstDotIndex);
    const afterDot = cleaned.slice(firstDotIndex + 1).replace(/\./g, "");
    sanitized = `${beforeDot}.${afterDot}`;
  }

  const parts = sanitized.split(".");
  const wholePart = parts[0] ? parseInt(parts[0], 10) : 0;
  let fractionalPart = 0;

  if (parts[1] !== undefined) {
    const fractionStr = parts[1].slice(0, 2).padEnd(2, "0");
    fractionalPart = parseInt(fractionStr, 10);
  }

  if (isNaN(wholePart) || isNaN(fractionalPart)) {
    return 0;
  }

  return wholePart * 100 + fractionalPart;
}

/**
 * Calculates the daily spending limit in cents by dividing
 * the remaining budget (minus savings goal) by the number of days left.
 * Returns 0 if end date is today or in the past.
 */
export function calculateDailyLimit(
  totalRemainingCents: number,
  endDate: string,
  savingsGoalCents?: number
): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(endDate);
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());

  const diffMs = endDay.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft <= 0) {
    return 0;
  }

  const spendable = Math.max(
    0,
    savingsGoalCents && savingsGoalCents > 0
      ? totalRemainingCents - savingsGoalCents
      : totalRemainingCents
  );

  return Math.floor(spendable / daysLeft);
}

/**
 * Determines the effective savings goal mode for a session.
 * When mode is explicitly set, returns that value.
 * For backward compatibility (mode is undefined), infers from the savingsGoal amount.
 */
export function getEffectiveSavingsGoalMode(session: BudgetSession): SavingsGoalMode {
  return session.savingsGoalMode ?? (session.savingsGoal > 0 ? "target_amount" : "spend_to_zero");
}

/**
 * Subtracts an expense from the total remaining budget.
 * All values are in cents/centavos (integers).
 */
export function applyExpense(
  totalRemainingCents: number,
  expenseCents: number
): number {
  return totalRemainingCents - expenseCents;
}

/**
 * Adds income either to the remaining budget or to the savings goal.
 * All values are in cents/centavos (integers).
 */
export function applyIncome(
  totalRemainingCents: number,
  incomeCents: number,
  allocateToSavings: boolean,
  savingsGoalCents: number
): IncomeAllocationResult {
  if (allocateToSavings) {
    return {
      newRemaining: totalRemainingCents,
      newSavingsGoal: savingsGoalCents + incomeCents,
    };
  }

  return {
    newRemaining: totalRemainingCents + incomeCents,
    newSavingsGoal: savingsGoalCents,
  };
}
