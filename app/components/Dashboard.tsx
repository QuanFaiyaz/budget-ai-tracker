"use client";

import { useState, useSyncExternalStore } from "react";
import type { BudgetSession, Currency } from "@/app/types/budget";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import { applyExpense, applyIncome } from "@/app/lib/calculator";
import CurrencyToggle from "@/app/components/CurrencyToggle";
import ThemeToggle from "@/app/components/ThemeToggle";
import BudgetSetup from "@/app/components/BudgetSetup";
import DailyLimitDisplay from "@/app/components/DailyLimitDisplay";
import TransactionEntry from "@/app/components/TransactionEntry";
import DataManagement from "@/app/components/DataManagement";

const STORAGE_KEY = "budget-session";

function validateStoredData(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return true;
    }
    const parsed = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof parsed.totalRemaining !== "number" ||
      typeof parsed.savingsGoal !== "number" ||
      typeof parsed.endDate !== "string" ||
      (parsed.currency !== "USD" && parsed.currency !== "PHP")
    ) {
      return false;
    }
    // Validate optional savingsGoalMode if present
    if (
      parsed.savingsGoalMode !== undefined &&
      parsed.savingsGoalMode !== "spend_to_zero" &&
      parsed.savingsGoalMode !== "target_amount"
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function subscribeToNothing() {
  return () => {};
}

function getHydrated() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export default function Dashboard() {
  const [session, setSession] = useLocalStorage<BudgetSession | null>(
    STORAGE_KEY,
    null
  );

  const isHydrated = useSyncExternalStore(
    subscribeToNothing,
    getHydrated,
    getServerSnapshot
  );

  const [hasError, setHasError] = useState(() => !validateStoredData());

  const handleSetup = (newSession: BudgetSession) => {
    setHasError(false);
    setSession(newSession);
  };

  const handleCurrencyToggle = (newCurrency: Currency) => {
    if (!session) return;
    setSession({ ...session, currency: newCurrency });
  };

  const handleExpense = (amountCents: number) => {
    if (!session) return;
    const newRemaining = applyExpense(session.totalRemaining, amountCents);
    setSession({ ...session, totalRemaining: newRemaining });
  };

  const handleIncome = (amountCents: number, allocateToSavings: boolean) => {
    if (!session) return;
    const result = applyIncome(
      session.totalRemaining,
      amountCents,
      allocateToSavings,
      session.savingsGoal
    );
    setSession({
      ...session,
      totalRemaining: result.newRemaining,
      savingsGoal: result.newSavingsGoal,
    });
  };

  const handleImport = (importedSession: BudgetSession) => {
    setHasError(false);
    setSession(importedSession);
  };

  const handleReset = () => {
    setHasError(false);
    setSession(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  if (!isHydrated) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div role="status" aria-label="Loading budget data" className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground" />
          <p className="mt-3 text-sm text-foreground/60">
            Loading your budget...
          </p>
        </div>
      </main>
    );
  }

  if (hasError) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <section
          aria-labelledby="error-heading"
          className="w-full max-w-md text-center"
        >
          <h2
            id="error-heading"
            className="text-xl font-semibold text-foreground"
          >
            Data Error
          </h2>
          <p className="mt-2 text-sm text-foreground/60">
            Your saved budget data appears to be corrupted and could not be
            loaded.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Start Fresh
          </button>
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <BudgetSetup onSetup={handleSetup} />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <header className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Budget Tracker
          </h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <CurrencyToggle
              currency={session.currency}
              onToggle={handleCurrencyToggle}
            />
          </div>
        </header>

        <DailyLimitDisplay session={session} />

        <TransactionEntry
          currency={session.currency}
          totalRemainingCents={session.totalRemaining}
          onExpense={handleExpense}
          onIncome={handleIncome}
        />

        <DataManagement session={session} onImport={handleImport} />

        <footer className="border-t border-foreground/10 pt-4">
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-foreground/50 underline transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Reset Budget
          </button>
        </footer>
      </div>
    </main>
  );
}
