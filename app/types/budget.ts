export type TransactionType = "expense" | "income";

export type Currency = "USD" | "PHP";

export type SavingsGoalMode = "spend_to_zero" | "target_amount";

export interface BudgetSession {
  totalRemaining: number; // Stored in cents/centavos
  savingsGoal: number; // Stored in cents/centavos
  endDate: string; // ISO Date
  currency: Currency; // Currency preference
  savingsGoalMode?: SavingsGoalMode; // Optional for backward compatibility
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
