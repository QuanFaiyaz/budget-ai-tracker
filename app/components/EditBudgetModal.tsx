"use client";

import { useState } from "react";
import type { BudgetSession, SavingsGoalMode } from "@/app/types/budget";
import {
  centsToDisplay,
  displayToCents,
  getCurrencySymbol,
} from "@/app/lib/calculator";

interface EditBudgetModalProps {
  session: BudgetSession;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updates: Partial<BudgetSession>) => void;
}

export default function EditBudgetModal({
  session,
  isOpen,
  onClose,
  onSave,
}: EditBudgetModalProps) {
  const [endDate, setEndDate] = useState(session.endDate);
  const [savingsGoal, setSavingsGoal] = useState(
    centsToDisplay(session.savingsGoal, session.currency).replace(
      getCurrencySymbol(session.currency),
      ""
    )
  );
  const [savingsGoalMode, setSavingsGoalMode] = useState<SavingsGoalMode>(
    session.savingsGoalMode ?? "spend_to_zero"
  );
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const symbol = getCurrencySymbol(session.currency);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const savingsCents =
      savingsGoalMode === "target_amount" ? displayToCents(savingsGoal) : 0;

    if (!endDate) {
      setError("Please select an end date.");
      return;
    }

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    if (endDate <= todayStr) {
      setError("End date must be in the future.");
      return;
    }

    if (savingsGoalMode === "target_amount" && savingsCents < 0) {
      setError("Savings goal cannot be negative.");
      return;
    }

    if (savingsGoalMode === "target_amount" && savingsCents >= session.totalRemaining) {
      setError("Savings goal must be less than total remaining budget.");
      return;
    }

    onSave({
      endDate,
      savingsGoal: savingsCents,
      savingsGoalMode,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-budget-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal content */}
      <div className="glass-card relative z-10 w-full max-w-sm p-6">
        <h2
          id="edit-budget-title"
          className="text-lg font-semibold text-foreground mb-4"
        >
          Edit Budget
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Savings Goal Mode */}
          <fieldset aria-describedby="edit-savings-mode-desc">
            <legend className="block text-sm font-medium text-foreground mb-2">
              Savings Goal Mode
            </legend>
            <p
              id="edit-savings-mode-desc"
              className="mb-2 text-xs text-foreground/50"
            >
              Choose how you want to manage your remaining budget.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label
                htmlFor="edit-mode-spend-to-zero"
                className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 transition-colors ${
                  savingsGoalMode === "spend_to_zero"
                    ? "border-foreground bg-foreground/5"
                    : "border-foreground/20 hover:border-foreground/40"
                }`}
              >
                <input
                  id="edit-mode-spend-to-zero"
                  type="radio"
                  name="edit-savings-goal-mode"
                  value="spend_to_zero"
                  checked={savingsGoalMode === "spend_to_zero"}
                  onChange={() => setSavingsGoalMode("spend_to_zero")}
                  className="h-4 w-4 accent-foreground"
                />
                <div>
                  <span className="text-sm font-medium text-foreground">
                    Spend to Zero
                  </span>
                </div>
              </label>
              <label
                htmlFor="edit-mode-target-amount"
                className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 transition-colors ${
                  savingsGoalMode === "target_amount"
                    ? "border-foreground bg-foreground/5"
                    : "border-foreground/20 hover:border-foreground/40"
                }`}
              >
                <input
                  id="edit-mode-target-amount"
                  type="radio"
                  name="edit-savings-goal-mode"
                  value="target_amount"
                  checked={savingsGoalMode === "target_amount"}
                  onChange={() => setSavingsGoalMode("target_amount")}
                  className="h-4 w-4 accent-foreground"
                />
                <div>
                  <span className="text-sm font-medium text-foreground">
                    Target Amount
                  </span>
                </div>
              </label>
            </div>
          </fieldset>

          {/* Savings Goal (only for target_amount mode) */}
          {savingsGoalMode === "target_amount" && (
            <div>
              <label
                htmlFor="edit-savings-goal"
                className="block text-sm font-medium text-foreground mb-1"
              >
                Savings Goal ({symbol})
              </label>
              <input
                id="edit-savings-goal"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={savingsGoal}
                onChange={(e) => setSavingsGoal(e.target.value)}
                className="w-full rounded-lg border border-foreground/20 bg-background px-4 py-2.5 text-foreground placeholder:text-foreground/40 focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/50"
              />
            </div>
          )}

          {/* End Date */}
          <div>
            <label
              htmlFor="edit-end-date"
              className="block text-sm font-medium text-foreground mb-1"
            >
              End Date
            </label>
            <input
              id="edit-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-foreground/20 bg-background px-4 py-2.5 text-foreground focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/50"
            />
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-foreground/20 px-4 py-2 text-sm font-medium text-foreground transition-opacity hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
