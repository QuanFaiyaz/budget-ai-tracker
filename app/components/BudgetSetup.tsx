"use client";

import { useState } from "react";
import type { Currency, BudgetSession, SavingsGoalMode } from "@/app/types/budget";
import { displayToCents, getCurrencySymbol } from "@/app/lib/calculator";
import CurrencyToggle from "@/app/components/CurrencyToggle";

interface BudgetSetupProps {
  onSetup: (session: BudgetSession) => void;
}

export default function BudgetSetup({ onSetup }: BudgetSetupProps) {
  const [totalRemaining, setTotalRemaining] = useState("");
  const [savingsGoal, setSavingsGoal] = useState("");
  const [savingsGoalMode, setSavingsGoalMode] = useState<SavingsGoalMode>("spend_to_zero");
  const [endDate, setEndDate] = useState("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const totalCents = displayToCents(totalRemaining);
    const savingsCents = savingsGoalMode === "target_amount" ? displayToCents(savingsGoal) : 0;

    if (totalCents <= 0) {
      setError("Total remaining budget must be greater than zero.");
      return;
    }

    if (savingsGoalMode === "target_amount" && savingsCents < 0) {
      setError("Savings goal cannot be negative.");
      return;
    }

    if (savingsGoalMode === "target_amount" && savingsCents >= totalCents) {
      setError("Savings goal must be less than total budget.");
      return;
    }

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

    onSetup({
      totalRemaining: totalCents,
      savingsGoal: savingsCents,
      endDate,
      currency,
      savingsGoalMode,
      initialBudget: totalCents,
      startDate: todayStr,
    });
  };

  const symbol = getCurrencySymbol(currency);

  return (
    <section
      aria-labelledby="budget-setup-heading"
      className="w-full max-w-md mx-auto"
    >
      <header className="mb-6 text-center">
        <h2
          id="budget-setup-heading"
          className="text-2xl font-semibold text-foreground"
        >
          Set Up Your Budget
        </h2>
        <p className="mt-2 text-sm text-foreground/60">
          Enter your budget details to get started.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex justify-center">
          <CurrencyToggle currency={currency} onToggle={setCurrency} />
        </div>

        <div>
          <label
            htmlFor="total-remaining"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Total Remaining Budget ({symbol})
          </label>
          <input
            id="total-remaining"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={totalRemaining}
            onChange={(e) => setTotalRemaining(e.target.value)}
            aria-describedby="total-remaining-desc"
            className="w-full rounded-lg border border-foreground/20 bg-background px-4 py-2.5 text-foreground placeholder:text-foreground/40 focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/50"
          />
          <p id="total-remaining-desc" className="mt-1 text-xs text-foreground/50">
            Enter the amount you have available to spend.
          </p>
        </div>

        <fieldset aria-describedby="savings-mode-desc">
          <legend className="block text-sm font-medium text-foreground mb-2">
            Savings Goal Mode
          </legend>
          <p id="savings-mode-desc" className="mb-3 text-xs text-foreground/50">
            Choose how you want to manage your budget over the period.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label
              htmlFor="mode-spend-to-zero"
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                savingsGoalMode === "spend_to_zero"
                  ? "border-foreground bg-foreground/5"
                  : "border-foreground/20 hover:border-foreground/40"
              }`}
            >
              <input
                id="mode-spend-to-zero"
                type="radio"
                name="savings-goal-mode"
                value="spend_to_zero"
                checked={savingsGoalMode === "spend_to_zero"}
                onChange={() => setSavingsGoalMode("spend_to_zero")}
                className="h-4 w-4 accent-foreground"
              />
              <div>
                <span className="text-sm font-medium text-foreground">
                  Spend to Zero
                </span>
                <p className="text-xs text-foreground/50">
                  Budget evenly to zero
                </p>
              </div>
            </label>
            <label
              htmlFor="mode-target-amount"
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                savingsGoalMode === "target_amount"
                  ? "border-foreground bg-foreground/5"
                  : "border-foreground/20 hover:border-foreground/40"
              }`}
            >
              <input
                id="mode-target-amount"
                type="radio"
                name="savings-goal-mode"
                value="target_amount"
                checked={savingsGoalMode === "target_amount"}
                onChange={() => setSavingsGoalMode("target_amount")}
                className="h-4 w-4 accent-foreground"
              />
              <div>
                <span className="text-sm font-medium text-foreground">
                  Target Amount
                </span>
                <p className="text-xs text-foreground/50">
                  Save a specific amount
                </p>
              </div>
            </label>
          </div>
        </fieldset>

        {savingsGoalMode === "target_amount" && (
          <div>
            <label
              htmlFor="savings-goal"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Savings Goal ({symbol})
            </label>
            <input
              id="savings-goal"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={savingsGoal}
              onChange={(e) => setSavingsGoal(e.target.value)}
              aria-describedby="savings-goal-desc"
              className="w-full rounded-lg border border-foreground/20 bg-background px-4 py-2.5 text-foreground placeholder:text-foreground/40 focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/50"
            />
            <p id="savings-goal-desc" className="mt-1 text-xs text-foreground/50">
              The amount you want to have remaining at the end date.
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="end-date"
            className="block text-sm font-medium text-foreground mb-1"
          >
            End Date
          </label>
          <input
            id="end-date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-describedby="end-date-desc"
            className="w-full rounded-lg border border-foreground/20 bg-background px-4 py-2.5 text-foreground focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/50"
          />
          <p id="end-date-desc" className="mt-1 text-xs text-foreground/50">
            The date by which you need to stay within budget.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          Start Tracking
        </button>
      </form>
    </section>
  );
}
