"use client";

import type { Transaction, Currency } from "@/app/types/budget";
import { centsToDisplay } from "@/app/lib/calculator";

interface TransactionHistoryProps {
  transactions: Transaction[];
  currency: Currency;
  onClearHistory: () => void;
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

export default function TransactionHistory({
  transactions,
  currency,
  onClearHistory,
}: TransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <section aria-labelledby="history-heading" className="space-y-3">
        <header>
          <h2
            id="history-heading"
            className="text-lg font-semibold text-foreground"
          >
            Transaction History
          </h2>
        </header>
        <div className="glass-card p-6 text-center">
          <p className="text-sm text-foreground/50">
            No transactions recorded yet. Start by recording an expense or
            income above.
          </p>
        </div>
      </section>
    );
  }

  const recentTransactions = transactions.slice(0, 20);

  return (
    <section aria-labelledby="history-heading" className="space-y-3">
      <header className="flex items-center justify-between">
        <h2
          id="history-heading"
          className="text-lg font-semibold text-foreground"
        >
          Transaction History
        </h2>
        <button
          type="button"
          onClick={onClearHistory}
          className="text-xs text-foreground/50 underline transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          aria-label="Clear all transaction history"
        >
          Clear History
        </button>
      </header>

      <div className="glass-card overflow-hidden">
        <ul
          className="max-h-80 divide-y divide-foreground/5 overflow-y-auto"
          aria-label="Recent transactions"
        >
          {recentTransactions.map((transaction) => (
            <li
              key={transaction.id}
              className="flex items-center gap-3 px-4 py-3"
            >
              {/* Type Icon */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  transaction.type === "expense"
                    ? "bg-accent-red/10 text-accent-red"
                    : "bg-accent-green/10 text-accent-green"
                }`}
                aria-hidden="true"
              >
                {transaction.type === "expense" ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14M5 12l7 7 7-7" />
                  </svg>
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                )}
              </div>

              {/* Transaction details */}
              <div className="flex flex-1 items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground capitalize">
                    {transaction.type}
                  </p>
                  {transaction.note && (
                    <p className="text-xs text-foreground/50">
                      {transaction.note}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      transaction.type === "expense"
                        ? "text-accent-red"
                        : "text-accent-green"
                    }`}
                  >
                    {transaction.type === "expense" ? "-" : "+"}
                    {centsToDisplay(transaction.amountCents, currency)}
                  </p>
                  <p className="text-xs text-foreground/40">
                    {getRelativeTime(transaction.timestamp)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
