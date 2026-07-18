"use client";

import { useState, useCallback, useRef } from "react";
import type {
  Transaction,
  Currency,
  DailySpendingRecord,
  BudgetSession,
} from "@/app/types/budget";
import { centsToDisplay } from "@/app/lib/calculator";
import { SAVINGS_ALLOCATION_NOTE } from "@/app/lib/constants";

interface HistoryTabProps {
  transactions: Transaction[];
  dailySpending: DailySpendingRecord[];
  currency: Currency;
  onClearHistory: () => void;
  session: BudgetSession;
}

type TabId = "spending" | "savings";

interface DateGroup {
  label: string;
  date: string;
  transactions: Transaction[];
  totalCents: number;
  dailyLimitCents: number | null;
}

function getDateLabel(dateStr: string): string {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (dateStr === todayStr) return "Today";
  if (dateStr === yesterdayStr) return "Yesterday";

  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function groupTransactionsByDate(
  transactions: Transaction[],
  type: "expense" | "income",
  dailySpending: DailySpendingRecord[]
): DateGroup[] {
  const filtered = transactions.filter((t) => t.type === type);
  const groups: Map<string, Transaction[]> = new Map();

  for (const t of filtered) {
    const dateKey = new Date(t.timestamp).toISOString().slice(0, 10);
    const existing = groups.get(dateKey);
    if (existing) {
      existing.push(t);
    } else {
      groups.set(dateKey, [t]);
    }
  }

  const dailySpendingMap = new Map<string, DailySpendingRecord>();
  for (const record of dailySpending) {
    dailySpendingMap.set(record.date, record);
  }

  const result: DateGroup[] = [];
  const sortedKeys = Array.from(groups.keys()).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  for (const dateKey of sortedKeys) {
    const txns = groups.get(dateKey)!;
    const totalCents = txns.reduce((sum, t) => sum + t.amountCents, 0);
    const dailyRecord = dailySpendingMap.get(dateKey);

    result.push({
      label: getDateLabel(dateKey),
      date: dateKey,
      transactions: txns,
      totalCents,
      dailyLimitCents: dailyRecord ? dailyRecord.dailyLimitCents : null,
    });
  }

  return result;
}

function getRelativeTime(timestamp: string): string {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export default function HistoryTab({
  transactions,
  dailySpending,
  currency,
  onClearHistory,
  session,
}: HistoryTabProps) {
  const [activeTab, setActiveTab] = useState<TabId>("spending");
  const tabListRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      const tabs: TabId[] = ["spending", "savings"];
      const currentIndex = tabs.indexOf(activeTab);

      let newIndex = currentIndex;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        newIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      }

      if (newIndex !== currentIndex) {
        setActiveTab(tabs[newIndex]);
        const tabListEl = tabListRef.current;
        if (tabListEl) {
          const buttons = tabListEl.querySelectorAll<HTMLButtonElement>(
            '[role="tab"]'
          );
          buttons[newIndex]?.focus();
        }
      }
    },
    [activeTab]
  );

  const spendingGroups = groupTransactionsByDate(
    transactions,
    "expense",
    dailySpending
  );
  const savingsTransactions = transactions.filter(
    (t) => t.type === "income" && t.note === SAVINGS_ALLOCATION_NOTE
  );
  const totalSavedCents = savingsTransactions.reduce(
    (sum, t) => sum + t.amountCents,
    0
  );

  return (
    <section aria-labelledby="history-tab-heading" className="space-y-3">
      <header className="flex items-center justify-between">
        <h2
          id="history-tab-heading"
          className="text-lg font-semibold text-foreground"
        >
          History
        </h2>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs text-foreground/50 underline transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            aria-label="Clear all transaction history"
          >
            Clear History
          </button>
        )}
      </header>

      <div className="glass-card overflow-hidden">
        {/* Tab navigation */}
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="History categories"
          className="flex border-b border-foreground/10"
        >
          <button
            type="button"
            role="tab"
            id="tab-spending"
            aria-selected={activeTab === "spending"}
            aria-controls="tabpanel-spending"
            tabIndex={activeTab === "spending" ? 0 : -1}
            onClick={() => setActiveTab("spending")}
            onKeyDown={handleKeyDown}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground ${
              activeTab === "spending"
                ? "border-b-2 border-accent-red text-accent-red"
                : "text-foreground/50 hover:text-foreground/70"
            }`}
          >
            Spending
          </button>
          <button
            type="button"
            role="tab"
            id="tab-savings"
            aria-selected={activeTab === "savings"}
            aria-controls="tabpanel-savings"
            tabIndex={activeTab === "savings" ? 0 : -1}
            onClick={() => setActiveTab("savings")}
            onKeyDown={handleKeyDown}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground ${
              activeTab === "savings"
                ? "border-b-2 border-accent-green text-accent-green"
                : "text-foreground/50 hover:text-foreground/70"
            }`}
          >
            Savings
          </button>
        </div>

        {/* Spending tab panel */}
        <div
          role="tabpanel"
          id="tabpanel-spending"
          aria-labelledby="tab-spending"
          hidden={activeTab !== "spending"}
          className="p-4"
        >
          {spendingGroups.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-foreground/50">
                No expenses recorded yet. Start by recording a purchase above.
              </p>
            </div>
          ) : (
            <div className="max-h-96 space-y-4 overflow-y-auto">
              {spendingGroups.map((group) => {
                const isOverLimit =
                  group.dailyLimitCents !== null &&
                  group.totalCents > group.dailyLimitCents;
                const isUnderLimit =
                  group.dailyLimitCents !== null &&
                  group.totalCents <= group.dailyLimitCents;

                return (
                  <div key={group.date}>
                    {/* Date header with daily summary */}
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground/60">
                        {group.label}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-medium ${
                            isOverLimit
                              ? "text-accent-red"
                              : isUnderLimit
                                ? "text-accent-green"
                                : "text-foreground/50"
                          }`}
                        >
                          {centsToDisplay(group.totalCents, currency)}
                        </span>
                        {group.dailyLimitCents !== null && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                              isOverLimit
                                ? "bg-accent-red/10 text-accent-red"
                                : "bg-accent-green/10 text-accent-green"
                            }`}
                          >
                            {isOverLimit ? "Over limit" : "Under limit"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Transaction list */}
                    <ul className="space-y-1">
                      {group.transactions.map((transaction) => (
                        <li
                          key={transaction.id}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-foreground/[0.02]"
                        >
                          <div
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-red/10 text-accent-red"
                            aria-hidden="true"
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 5v14M5 12l7 7 7-7" />
                            </svg>
                          </div>
                          <div className="flex flex-1 items-center justify-between">
                            <div>
                              <p className="text-sm text-foreground">
                                {transaction.note || "Expense"}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-accent-red">
                                -{centsToDisplay(transaction.amountCents, currency)}
                              </p>
                              <p className="text-[10px] text-foreground/40">
                                {getRelativeTime(transaction.timestamp)}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Savings tab panel */}
        <div
          role="tabpanel"
          id="tabpanel-savings"
          aria-labelledby="tab-savings"
          hidden={activeTab !== "savings"}
          className="p-4"
        >
          {/* Savings summary */}
          <div className="mb-4 rounded-lg bg-accent-green/5 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-foreground/50">Savings Goal</p>
                <p className="text-base font-semibold text-foreground">
                  {centsToDisplay(session.savingsGoal, currency)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-foreground/50">Total Saved</p>
                <p className="text-base font-semibold text-accent-green">
                  {centsToDisplay(totalSavedCents, currency)}
                </p>
              </div>
            </div>
            <div className="mt-2">
              <p className="text-xs text-foreground/50">
                Mode:{" "}
                <span className="font-medium text-foreground/70">
                  {session.savingsGoalMode === "target_amount"
                    ? "Target Amount"
                    : "Spend to Zero"}
                </span>
              </p>
            </div>
            {/* Progress bar */}
            {session.savingsGoal > 0 && (
              <div className="mt-3">
                <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
                  <div
                    className="h-full rounded-full bg-accent-green transition-all"
                    style={{
                      width: `${Math.min(100, (totalSavedCents / session.savingsGoal) * 100)}%`,
                    }}
                    role="progressbar"
                    aria-valuenow={totalSavedCents}
                    aria-valuemin={0}
                    aria-valuemax={session.savingsGoal}
                    aria-label="Savings progress"
                  />
                </div>
                <p className="mt-1 text-[10px] text-foreground/40">
                  {Math.min(
                    100,
                    Math.round((totalSavedCents / session.savingsGoal) * 100)
                  )}
                  % of goal reached
                </p>
              </div>
            )}
          </div>

          {/* Savings transactions */}
          {savingsTransactions.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-foreground/50">
                No savings recorded yet. Allocate income to savings to see your
                progress here.
              </p>
            </div>
          ) : (
            <div className="max-h-64 space-y-1 overflow-y-auto">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/60">
                Savings Transactions
              </h3>
              <ul className="space-y-1">
                {savingsTransactions.map((transaction) => (
                  <li
                    key={transaction.id}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-foreground/[0.02]"
                  >
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-green/10 text-accent-green"
                      aria-hidden="true"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 19V5M5 12l7-7 7 7" />
                      </svg>
                    </div>
                    <div className="flex flex-1 items-center justify-between">
                      <p className="text-sm text-foreground">
                        Allocated to savings
                      </p>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-accent-green">
                          +{centsToDisplay(transaction.amountCents, currency)}
                        </p>
                        <p className="text-[10px] text-foreground/40">
                          {getRelativeTime(transaction.timestamp)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
