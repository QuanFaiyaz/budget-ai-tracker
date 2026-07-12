"use client";

import { useCallback } from "react";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import type {
  Transaction,
  TransactionType,
  DailySpendingRecord,
} from "@/app/types/budget";

const TRANSACTION_HISTORY_KEY = "transaction-history";
const DAILY_SPENDING_KEY = "daily-spending";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function useTransactionHistory() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>(
    TRANSACTION_HISTORY_KEY,
    []
  );
  const [dailySpending, setDailySpending] = useLocalStorage<
    DailySpendingRecord[]
  >(DAILY_SPENDING_KEY, []);

  const addTransaction = useCallback(
    (
      type: TransactionType,
      amountCents: number,
      dailyLimitCents: number,
      note?: string
    ) => {
      const newTransaction: Transaction = {
        id: generateId(),
        type,
        amountCents,
        timestamp: new Date().toISOString(),
        note,
      };

      setTransactions((prev) => [newTransaction, ...prev]);

      // Update daily spending record for expenses
      if (type === "expense") {
        const today = getTodayDateString();
        setDailySpending((prev) => {
          const existingIndex = prev.findIndex(
            (record) => record.date === today
          );
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = {
              ...updated[existingIndex],
              totalSpentCents:
                updated[existingIndex].totalSpentCents + amountCents,
              dailyLimitCents,
            };
            return updated;
          }
          return [
            ...prev,
            { date: today, totalSpentCents: amountCents, dailyLimitCents },
          ];
        });
      }

      return newTransaction;
    },
    [setTransactions, setDailySpending]
  );

  const getRecentTransactions = useCallback(
    (limit: number): Transaction[] => {
      return transactions.slice(0, limit);
    },
    [transactions]
  );

  const clearHistory = useCallback(() => {
    setTransactions([]);
    setDailySpending([]);
  }, [setTransactions, setDailySpending]);

  return {
    transactions,
    dailySpending,
    addTransaction,
    getRecentTransactions,
    clearHistory,
  };
}
