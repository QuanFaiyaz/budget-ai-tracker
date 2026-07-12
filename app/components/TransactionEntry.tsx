"use client";

import { useState } from "react";
import confetti from "canvas-confetti";
import type { TransactionType, Currency } from "@/app/types/budget";
import {
  displayToCents,
  getCurrencySymbol,
  centsToDisplay,
} from "@/app/lib/calculator";

interface TransactionEntryProps {
  currency: Currency;
  totalRemainingCents: number;
  dailyLimitCents: number;
  onExpense: (amountCents: number) => void;
  onIncome: (amountCents: number, allocateToSavings: boolean) => void;
}

const QUICK_AMOUNTS_USD = [500, 1000, 2000, 5000]; // in cents
const QUICK_AMOUNTS_PHP = [10000, 25000, 50000, 100000]; // in centavos

function getQuickAmounts(currency: Currency): number[] {
  return currency === "USD" ? QUICK_AMOUNTS_USD : QUICK_AMOUNTS_PHP;
}

function formatQuickAmount(amountCents: number, currency: Currency): string {
  const symbol = getCurrencySymbol(currency);
  const whole = amountCents / 100;
  return `${symbol}${whole}`;
}

export default function TransactionEntry({
  currency,
  totalRemainingCents,
  dailyLimitCents,
  onExpense,
  onIncome,
}: TransactionEntryProps) {
  const [activeTab, setActiveTab] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [allocateToSavings, setAllocateToSavings] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<TransactionType | null>(
    null
  );
  const [showCheckmark, setShowCheckmark] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingExpenseCents, setPendingExpenseCents] = useState<number | null>(
    null
  );

  const symbol = getCurrencySymbol(currency);
  const quickAmounts = getQuickAmounts(currency);

  const handleQuickAdd = (amountCents: number) => {
    const display = (amountCents / 100).toFixed(2);
    setAmount(display);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setFeedbackType(null);
    setError(null);
    setShowCheckmark(false);

    const cents = displayToCents(amount);
    if (cents <= 0) {
      setError("Please enter an amount greater than zero.");
      return;
    }

    // For expenses, warn if this would take the budget below zero
    if (activeTab === "expense" && cents > totalRemainingCents) {
      setPendingExpenseCents(cents);
      return;
    }

    processTransaction(cents);
  };

  const fireConfetti = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });
  };

  const processTransaction = (cents: number) => {
    setProcessing(true);
    setPendingExpenseCents(null);

    // Simulate brief processing for UI feedback
    setTimeout(() => {
      if (activeTab === "expense") {
        onExpense(cents);
        setFeedback("Expense recorded successfully.");
        setFeedbackType("expense");

        // Fire confetti if still under daily limit after this expense
        const remainingAfter = totalRemainingCents - cents;
        if (remainingAfter >= 0 && cents <= dailyLimitCents) {
          fireConfetti();
          setShowCheckmark(true);
        }
      } else {
        onIncome(cents, allocateToSavings);
        setFeedback(
          allocateToSavings
            ? "Income added to savings goal."
            : "Income added to daily budget."
        );
        setFeedbackType("income");
        // Only fire confetti for meaningful income amounts (>= $1 / P1)
        if (cents >= 100) {
          fireConfetti();
          setShowCheckmark(true);
        }
      }

      setAmount("");
      setAllocateToSavings(false);
      setProcessing(false);

      // Reset checkmark after animation completes
      setTimeout(() => setShowCheckmark(false), 1500);
    }, 150);
  };

  const handleConfirmOverspend = () => {
    if (pendingExpenseCents !== null) {
      processTransaction(pendingExpenseCents);
    }
  };

  const handleCancelOverspend = () => {
    setPendingExpenseCents(null);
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

      <nav
        aria-label="Transaction type"
        className="flex gap-1 rounded-lg bg-foreground/5 p-1"
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab("expense");
            setFeedback(null);
            setFeedbackType(null);
            setError(null);
            setShowCheckmark(false);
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
            setFeedbackType(null);
            setError(null);
            setShowCheckmark(false);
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
          <p
            id="transaction-amount-desc"
            className="mt-1 text-xs text-foreground/50"
          >
            {activeTab === "expense"
              ? "This will reduce your remaining budget."
              : "This will increase your budget or savings."}
          </p>

          {/* Quick-add pill buttons */}
          {activeTab === "expense" && (
            <div
              className="mt-3 flex flex-wrap gap-2"
              aria-label="Quick add amounts"
            >
              {quickAmounts.map((amountCents) => (
                <button
                  key={amountCents}
                  type="button"
                  onClick={() => handleQuickAdd(amountCents)}
                  disabled={processing}
                  className="rounded-full border border-foreground/20 px-3 py-1.5 text-xs font-medium text-foreground/70 transition-all hover:border-foreground/40 hover:bg-foreground/5 hover:text-foreground active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50"
                >
                  {formatQuickAmount(amountCents, currency)}
                </button>
              ))}
            </div>
          )}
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

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
          >
            {error}
          </div>
        )}

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
              feedbackType === "expense"
                ? "feedback-pulse-red bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                : "feedback-pulse-green bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
            }`}
          >
            {showCheckmark && (
              <svg
                className="checkmark-animation h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M5 13l4 4L19 7"
                  className="checkmark-path"
                />
              </svg>
            )}
            <span>{feedback}</span>
          </div>
        )}

        {pendingExpenseCents !== null && (
          <div
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-900/20"
          >
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
              This expense of {centsToDisplay(pendingExpenseCents, currency)}{" "}
              exceeds your remaining budget of{" "}
              {centsToDisplay(totalRemainingCents, currency)}. Your balance will
              go negative.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleConfirmOverspend}
                className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                Record Anyway
              </button>
              <button
                type="button"
                onClick={handleCancelOverspend}
                className="rounded-md border border-amber-300 bg-transparent px-3 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900/40"
              >
                Cancel
              </button>
            </div>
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
