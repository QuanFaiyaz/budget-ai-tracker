export type TransactionType = "expense" | "income";

export type Currency = "USD" | "PHP";

export interface BudgetSession {
  totalRemaining: number; // Stored in cents/centavos
  savingsGoal: number; // Stored in cents/centavos
  endDate: string; // ISO Date
  currency: Currency; // Currency preference
}

export interface IncomeAllocationResult {
  newRemaining: number;
  newSavingsGoal: number;
}
