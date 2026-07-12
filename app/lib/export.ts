import type { BudgetSession, Currency, SavingsGoalMode } from "@/app/types/budget";

/**
 * Triggers a JSON file download of the budget session state.
 */
export function exportBudgetAsJSON(session: BudgetSession): void {
  const json = JSON.stringify(session, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "budget-session.json";
  link.click();

  URL.revokeObjectURL(url);
}

/**
 * Validates that the given value matches the BudgetSession structure.
 */
function isValidBudgetSession(data: unknown): data is BudgetSession {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.totalRemaining !== "number" || !Number.isInteger(obj.totalRemaining)) {
    return false;
  }

  if (typeof obj.savingsGoal !== "number" || !Number.isInteger(obj.savingsGoal)) {
    return false;
  }

  if (typeof obj.endDate !== "string") {
    return false;
  }

  // Validate endDate is a valid ISO date string
  const dateCheck = new Date(obj.endDate);
  if (isNaN(dateCheck.getTime())) {
    return false;
  }

  if (!isValidCurrency(obj.currency)) {
    return false;
  }

  // Validate optional savingsGoalMode if present
  if (obj.savingsGoalMode !== undefined && !isValidSavingsGoalMode(obj.savingsGoalMode)) {
    return false;
  }

  // Validate optional initialBudget if present
  if (
    obj.initialBudget !== undefined &&
    (typeof obj.initialBudget !== "number" || !Number.isInteger(obj.initialBudget))
  ) {
    return false;
  }

  // Validate optional startDate if present (must be a valid YYYY-MM-DD date)
  if (obj.startDate !== undefined) {
    if (
      typeof obj.startDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(obj.startDate as string) ||
      isNaN(Date.parse(obj.startDate as string))
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Type guard to check if a value is a valid Currency.
 */
function isValidCurrency(value: unknown): value is Currency {
  return value === "USD" || value === "PHP";
}

/**
 * Type guard to check if a value is a valid SavingsGoalMode.
 */
function isValidSavingsGoalMode(value: unknown): value is SavingsGoalMode {
  return value === "spend_to_zero" || value === "target_amount";
}

/**
 * Reads and validates an uploaded JSON file, returning the parsed
 * BudgetSession or null if the data is invalid.
 */
export function importBudgetFromJSON(file: File): Promise<BudgetSession | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        if (typeof text !== "string") {
          resolve(null);
          return;
        }

        const parsed: unknown = JSON.parse(text);

        if (isValidBudgetSession(parsed)) {
          resolve(parsed);
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };

    reader.onerror = () => {
      resolve(null);
    };

    reader.readAsText(file);
  });
}
