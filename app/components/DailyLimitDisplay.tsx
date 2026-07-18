"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { BudgetSession } from "@/app/types/budget";
import {
  centsToDisplay,
  calculateDailyLimit,
  getEffectiveSavingsGoalMode,
} from "@/app/lib/calculator";
import AnimatedNumber from "@/app/components/AnimatedNumber";
import ProgressRing from "@/app/components/ProgressRing";
import BudgetHealthScore from "@/app/components/BudgetHealthScore";

interface DailyLimitDisplayProps {
  session: BudgetSession;
}

export default function DailyLimitDisplay({ session }: DailyLimitDisplayProps) {
  const { totalRemaining, savingsGoal, endDate, currency } = session;

  // Use centralized helper for mode inference (handles backward compat)
  const effectiveMode = getEffectiveSavingsGoalMode(session);
  const savingsGoalForCalc = effectiveMode === "target_amount" ? savingsGoal : 0;
  const dailyLimit = calculateDailyLimit(totalRemaining, endDate, savingsGoalForCalc);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(endDate);
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const diffMs = endDay.getTime() - today.getTime();
  const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  // Calculate budget consumption percentage
  // Use initialBudget if available for accurate calculation, otherwise fall back to heuristic
  const spendable = Math.max(0, totalRemaining - savingsGoalForCalc);
  let budgetConsumedPercent: number;

  if (session.initialBudget && session.initialBudget > 0) {
    // Accurate calculation using stored initial budget
    const initialSpendable = Math.max(0, session.initialBudget - savingsGoalForCalc);
    budgetConsumedPercent =
      initialSpendable > 0
        ? ((initialSpendable - spendable) / initialSpendable) * 100
        : 0;
  } else {
    // Fallback heuristic for sessions created before initialBudget was tracked
    const totalPeriodDays = daysLeft > 0 ? Math.max(daysLeft, 1) : 30;
    const totalSpendableBudget = spendable + dailyLimit * (totalPeriodDays - daysLeft);
    budgetConsumedPercent =
      totalSpendableBudget > 0
        ? ((totalSpendableBudget - spendable) / totalSpendableBudget) * 100
        : 0;
  }

  // Clamp between 0 and 100
  budgetConsumedPercent = Math.max(0, Math.min(100, budgetConsumedPercent));

  // Days remaining progress - show how far into the period we are
  // Approximate total period based on a 30-day cycle (common budgeting period)
  const totalPeriodForDays = daysLeft > 0 ? Math.max(daysLeft, 1) : 30;
  const estimatedTotalDays = Math.max(daysLeft + Math.round(totalPeriodForDays * 0.5), daysLeft + 1);
  const daysElapsed = Math.max(0, estimatedTotalDays - daysLeft);
  const daysProgressPercent =
    estimatedTotalDays > 0
      ? Math.min((daysElapsed / estimatedTotalDays) * 100, 100)
      : 0;

  // Computation breakdown popover state
  const [showBreakdown, setShowBreakdown] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleToggle = useCallback(() => {
    setShowBreakdown((prev) => !prev);
  }, []);

  const handleClosePopover = useCallback(() => {
    setShowBreakdown(false);
    buttonRef.current?.focus();
  }, []);

  const handlePopoverKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClosePopover();
      }
    },
    [handleClosePopover]
  );

  // Move focus into the popover when it opens
  useEffect(() => {
    if (showBreakdown && popoverRef.current) {
      popoverRef.current.focus();
    }
  }, [showBreakdown]);

  useEffect(() => {
    if (!showBreakdown) return;

    function handleClickOutside(event: PointerEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowBreakdown(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [showBreakdown]);

  return (
    <section aria-labelledby="daily-limit-heading" className="space-y-4">
      <header>
        <h2
          id="daily-limit-heading"
          className="text-lg font-semibold text-foreground"
        >
          Daily Budget Overview
        </h2>
      </header>

      {/* Main daily limit card with glassmorphism */}
      <div className="glass-card p-6 text-center relative">
        {/* Question mark icon for computation breakdown */}
        <button
          ref={buttonRef}
          onClick={handleToggle}
          aria-label="Show daily limit computation breakdown"
          aria-expanded={showBreakdown}
          className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full border border-foreground/20 bg-foreground/5 text-foreground/60 transition-colors hover:bg-foreground/10 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-accent-blue"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 11-1.061-1.061 3 3 0 112.871 5.026v.345a.75.75 0 01-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 108.94 6.94zM10 15a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* Computation breakdown popover */}
        {showBreakdown && (
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Daily limit computation breakdown"
            aria-modal="true"
            tabIndex={-1}
            onKeyDown={handlePopoverKeyDown}
            className="absolute top-12 left-0 right-0 z-10 mx-auto max-w-72 rounded-xl border border-foreground/15 bg-background/95 p-4 text-left shadow-lg backdrop-blur-md sm:left-auto sm:right-3 sm:mx-0 sm:max-w-80"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">
                How is this calculated?
              </h3>
              <button
                onClick={handleClosePopover}
                aria-label="Close computation breakdown"
                className="flex h-5 w-5 items-center justify-center rounded-full text-foreground/50 transition-colors hover:text-foreground"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>

            {daysLeft === 0 ? (
              <p className="text-sm text-foreground/70">
                Your budget period has ended. The daily limit cannot be calculated
                because there are no remaining days.
              </p>
            ) : (
              <div className="space-y-3">
                {/* Formula */}
                <div className="rounded-lg bg-foreground/5 p-3">
                  <p className="text-xs font-medium text-foreground/50 uppercase tracking-wide mb-1">
                    Formula
                  </p>
                  <p className="text-sm font-mono text-foreground/80">
                    Daily Limit = (Total Remaining - Savings Goal) / Days Left
                  </p>
                </div>

                {/* Actual values */}
                <div className="rounded-lg bg-foreground/5 p-3">
                  <p className="text-xs font-medium text-foreground/50 uppercase tracking-wide mb-1">
                    Your Values
                  </p>
                  <p className="text-sm font-mono text-foreground/80 break-words">
                    ({centsToDisplay(totalRemaining, currency)} - {centsToDisplay(savingsGoalForCalc, currency)}) / {daysLeft} day{daysLeft === 1 ? "" : "s"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    = {centsToDisplay(dailyLimit, currency)}/day
                  </p>
                </div>

                {/* Step-by-step */}
                <ul className="space-y-1 text-xs text-foreground/60">
                  <li className="flex justify-between">
                    <span>Total Remaining:</span>
                    <span className="font-medium text-foreground/80">{centsToDisplay(totalRemaining, currency)}</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Savings Goal:</span>
                    <span className="font-medium text-foreground/80">{centsToDisplay(savingsGoalForCalc, currency)}</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Spendable Amount:</span>
                    <span className="font-medium text-foreground/80">{centsToDisplay(spendable, currency)}</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Days Left:</span>
                    <span className="font-medium text-foreground/80">{daysLeft}</span>
                  </li>
                  <li className="flex justify-between border-t border-foreground/10 pt-1">
                    <span className="font-semibold text-foreground/80">Daily Limit:</span>
                    <span className="font-semibold text-foreground">{centsToDisplay(dailyLimit, currency)}</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-8">
          {/* Progress Ring */}
          <ProgressRing
            percentage={budgetConsumedPercent}
            size={110}
            strokeWidth={8}
            label="spent"
          />

          {/* Daily limit display */}
          <div className="flex flex-col items-center sm:items-start">
            <p className="text-sm font-medium text-foreground/60 uppercase tracking-wide">
              Your Daily Limit
            </p>
            <div
              className="mt-2 text-4xl font-bold text-foreground sm:text-5xl"
              aria-live="polite"
              aria-label={`Daily spending limit: ${centsToDisplay(dailyLimit, currency)}`}
            >
              <AnimatedNumber value={dailyLimit} currency={currency} />
            </div>
            <p className="mt-2 text-sm text-foreground/50">
              {daysLeft === 0
                ? "Budget period has ended"
                : `${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`}
            </p>
          </div>
        </div>

        {/* Days remaining progress bar */}
        <div className="mt-5 w-full">
          <div className="flex items-center justify-between text-xs text-foreground/50 mb-1.5">
            <span>{daysElapsed} days elapsed</span>
            <span>{daysLeft} days left</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-foreground/10"
            role="progressbar"
            aria-valuenow={Math.round(daysProgressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Days elapsed: ${daysElapsed} of ${estimatedTotalDays}`}
          >
            <div
              className="h-full rounded-full bg-accent-blue transition-all duration-500"
              style={{ width: `${daysProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats grid with glassmorphism */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="glass-card p-4">
          <p className="text-xs font-medium text-foreground/60 uppercase tracking-wide">
            Total Remaining
          </p>
          <div className="mt-1 text-xl font-semibold text-foreground">
            <AnimatedNumber value={totalRemaining} currency={currency} />
          </div>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-medium text-foreground/60 uppercase tracking-wide">
            Savings Goal
          </p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {effectiveMode === "spend_to_zero" ? (
              <span className="text-foreground/70">Spend to Zero</span>
            ) : (
              centsToDisplay(savingsGoal, currency)
            )}
          </p>
        </div>
      </div>

      {/* Budget Health Score */}
      <BudgetHealthScore
        dailyLimit={dailyLimit}
        totalRemaining={totalRemaining}
        daysLeft={daysLeft}
        savingsGoal={savingsGoalForCalc}
        initialBudget={session.initialBudget}
        startDate={session.startDate}
        endDate={session.endDate}
      />
    </section>
  );
}
