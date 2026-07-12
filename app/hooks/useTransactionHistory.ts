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
const MAX_TRANSACTIONS = 200;
const MAX_DAILY_SPENDING_AGE_DAYS = 90;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function evictOldRecords(records: DailySpendingRecord[]): DailySpendingRecord[] {
  const now = new Date();
  const cutoff = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - MAX_DAILY_SPENDING_AGE_DAYS
  );
  const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, "0")}-${String(cutoff.getDate()).padStart(2, "0")}`;
  return records.filter((record) => record.date >= cutoffStr);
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

      setTransactions((prev) => {
        const updated = [newTransaction, ...prev];
        // Cap at MAX_TRANSACTIONS to prevent unbounded growth
        if (updated.length > MAX_TRANSACTIONS) {
          return updated.slice(0, MAX_TRANSACTIONS);
        }
        return updated;
      });

      // Update daily spending record for expenses
      if (type === "expense") {
        const today = getTodayDateString();
        setDailySpending((prev) => {
          const existingIndex = prev.findIndex(
            (record) => record.date === today
          );
          let updated: DailySpendingRecord[];
          if (existingIndex >= 0) {
            updated = [...prev];
            updated[existingIndex] = {
              ...updated[existingIndex],
              totalSpentCents:
                updated[existingIndex].totalSpentCents + amountCents,
              dailyLimitCents,
            };
          } else {
            updated = [
              ...prev,
              { date: today, totalSpentCents: amountCents, dailyLimitCents },
            ];
          }
          // Evict records older than 90 days
          return evictOldRecords(updated);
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
