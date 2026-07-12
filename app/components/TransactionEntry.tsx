"use client";

import { useState } from "react";
import type { TransactionType, Currency } from "@/app/types/budget";
import { displayToCents, getCurrencySymbol } from "@/app/lib/calculator";

interface TransactionEntryProps {
  currency: Currency;
  onExpense: (amountCents: number) => void;
  onIncome: (amountCents: number, allocateToSavings: boolean) => void;
}

export default function TransactionEntry({
  currency,
  onExpense,
  onIncome,
}: TransactionEntryProps) {
  const [activeTab, setActiveTab] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [allocateToSavings, setAllocateToSavings] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const symbol = getCurrencySymbol(currency);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const cents = displayToCents(amount);
    if (cents <= 0) {
      setFeedback("Please enter an amount greater than zero.");
      return;
    }

    setProcessing(true);

    // Simulate brief processing for UI feedback
    setTimeout(() => {
      if (activeTab === "expense") {
        onExpense(cents);
        setFeedback("Expense recorded successfully.");
      } else {
        onIncome(cents, allocateToSavings);
        setFeedback(
          allocateToSavings
            ? "Income added to savings goal."
            : "Income added to daily budget."
        );
      }

      setAmount("");
      setAllocateToSavings(false);
      setProcessing(false);
    }, 150);
  };

  return (
    <section aria-labelledby="transaction-heading" className="space-y-4">
      <header>
        <h2
          id="transaction-heading"
          className="text-lg font-semibold text-foreground"
        >
          Record Transaction
        </h2>
      </header>

      <nav aria-label="Transaction type" className="flex gap-1 rounded-lg bg-foreground/5 p-1">
        <button
          type="button"
          onClick={() => {
            setActiveTab("expense");
            setFeedback(null);
          }}
          aria-pressed={activeTab === "expense"}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
            activeTab === "expense"
              ? "bg-background text-foreground shadow-sm"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          Unexpected Expense
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("income");
            setFeedback(null);
          }}
          aria-pressed={activeTab === "income"}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
            activeTab === "income"
              ? "bg-background text-foreground shadow-sm"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          Unexpected Income
        </button>
      </nav>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="transaction-amount"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Amount ({symbol})
          </label>
          <input
            id="transaction-amount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={processing}
            aria-describedby="transaction-amount-desc"
            className="w-full rounded-lg border border-foreground/20 bg-background px-4 py-2.5 text-foreground placeholder:text-foreground/40 focus:border-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/50 disabled:opacity-50"
          />
          <p id="transaction-amount-desc" className="mt-1 text-xs text-foreground/50">
            {activeTab === "expense"
              ? "This will reduce your remaining budget."
              : "This will increase your budget or savings."}
          </p>
        </div>

        {activeTab === "income" && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              Allocate income to:
            </legend>
            <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="allocation"
                  checked={!allocateToSavings}
                  onChange={() => setAllocateToSavings(false)}
                  disabled={processing}
                  className="h-4 w-4 accent-foreground"
                />
                <span className="text-sm text-foreground">
                  Increase daily limit
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="allocation"
                  checked={allocateToSavings}
                  onChange={() => setAllocateToSavings(true)}
                  disabled={processing}
                  className="h-4 w-4 accent-foreground"
                />
                <span className="text-sm text-foreground">
                  Add to savings goal
                </span>
              </label>
            </div>
          </fieldset>
        )}

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400"
          >
            {feedback}
          </div>
        )}

        <button
          type="submit"
          disabled={processing}
          className="w-full rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {processing
            ? "Processing..."
            : activeTab === "expense"
              ? "Record Expense"
              : "Record Income"}
        </button>
      </form>
    </section>
  );
}
