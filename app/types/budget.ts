export type TransactionType = "expense" | "income";

export type Currency = "USD" | "PHP";

export type SavingsGoalMode = "spend_to_zero" | "target_amount";

export interface BudgetSession {
  totalRemaining: number; // Stored in cents/centavos
  savingsGoal: number; // Stored in cents/centavos
  endDate: string; // ISO Date
  currency: Currency; // Currency preference
  savingsGoalMode?: SavingsGoalMode; // Optional for backward compatibility
  initialBudget?: number; // Original budget at creation time (cents), optional for backward compat
  startDate?: string; // ISO Date when the budget period started, optional for backward compat
}

export interface IncomeAllocationResult {
  newRemaining: number;
  newSavingsGoal: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amountCents: number;
  timestamp: string;
  note?: string;
}

export interface DailySpendingRecord {
  date: string;
  totalSpentCents: number;
  dailyLimitCents: number;
}

export type SavingsPlanType = "aggressive" | "balanced" | "relaxed" | "custom";

export interface SavingsPlan {
  type: SavingsPlanType;
  label: string;
  description: string;
  savingsPercentage: number;
}
