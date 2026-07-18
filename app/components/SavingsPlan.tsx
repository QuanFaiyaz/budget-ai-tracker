"use client";

import { useCallback, useRef } from "react";
import type {
  SavingsPlan as SavingsPlanData,
  SavingsPlanType,
  Currency,
  SavingsGoalMode,
} from "@/app/types/budget";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import { centsToDisplay } from "@/app/lib/calculator";

const SAVINGS_PLANS: SavingsPlanData[] = [
  {
    type: "aggressive",
    label: "Aggressive Saver",
    description: "Save aggressively for your goals",
    savingsPercentage: 30,
  },
  {
    type: "balanced",
    label: "Balanced",
    description: "A balanced approach to saving and spending",
    savingsPercentage: 20,
  },
  {
    type: "relaxed",
    label: "Relaxed",
    description: "More flexibility with a modest savings target",
    savingsPercentage: 10,
  },
  {
    type: "custom",
    label: "Custom",
    description: "Keep your manually set savings goal",
    savingsPercentage: 0,
  },
];

const PLAN_TYPES: SavingsPlanType[] = SAVINGS_PLANS.map((p) => p.type);

interface SavingsPlanProps {
  totalRemainingCents: number;
  currency: Currency;
  initialBudgetCents?: number;
  currentSavingsGoalCents: number;
  currentSavingsGoalMode?: SavingsGoalMode;
  onApplySavingsGoal?: (savingsCents: number) => void;
}

export default function SavingsPlan({
  totalRemainingCents,
  currency,
  initialBudgetCents,
  currentSavingsGoalCents,
  currentSavingsGoalMode,
  onApplySavingsGoal,
}: SavingsPlanProps) {
  const [selectedPlan, setSelectedPlan] = useLocalStorage<SavingsPlanType>(
    "savings-plan",
    "custom"
  );

  const radioGroupRef = useRef<HTMLDivElement>(null);

  const handleSelectPlan = useCallback(
    (planType: SavingsPlanType) => {
      setSelectedPlan(planType);
    },
    [setSelectedPlan]
  );

  const focusRadio = useCallback((index: number) => {
    if (!radioGroupRef.current) return;
    const radios =
      radioGroupRef.current.querySelectorAll<HTMLDivElement>('[role="radio"]');
    radios[index]?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const currentIndex = PLAN_TYPES.indexOf(selectedPlan);
      let newIndex = currentIndex;

      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        newIndex = (currentIndex + 1) % PLAN_TYPES.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        newIndex =
          (currentIndex - 1 + PLAN_TYPES.length) % PLAN_TYPES.length;
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        return;
      } else {
        return;
      }

      handleSelectPlan(PLAN_TYPES[newIndex]);
      focusRadio(newIndex);
    },
    [selectedPlan, handleSelectPlan, focusRadio]
  );

  // Use initialBudgetCents for computation (stays constant), fall back to totalRemainingCents
  const baseBudgetCents = initialBudgetCents ?? totalRemainingCents;

  const selectedPlanData = SAVINGS_PLANS.find((p) => p.type === selectedPlan);
  const suggestedSavingsCents =
    selectedPlanData && selectedPlanData.type !== "custom"
      ? Math.round(
          (baseBudgetCents * selectedPlanData.savingsPercentage) / 100
        )
      : null;

  // Derive applied state from session props instead of ephemeral useState
  const applied =
    suggestedSavingsCents !== null &&
    currentSavingsGoalCents === suggestedSavingsCents &&
    currentSavingsGoalMode === "target_amount";

  // When the session has a target_amount goal that differs from the current suggestion
  const goalDiffersFromSuggestion =
    suggestedSavingsCents !== null &&
    currentSavingsGoalMode === "target_amount" &&
    currentSavingsGoalCents > 0 &&
    currentSavingsGoalCents !== suggestedSavingsCents;

  const exceedsRemaining =
    suggestedSavingsCents !== null &&
    suggestedSavingsCents > totalRemainingCents;

  const handleApply = () => {
    if (
      suggestedSavingsCents !== null &&
      onApplySavingsGoal &&
      !exceedsRemaining
    ) {
      onApplySavingsGoal(suggestedSavingsCents);
    }
  };

  // Don't show the suggestion box if the base budget is zero
  if (baseBudgetCents === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="savings-plan-heading"
      className="glass-card p-4 sm:p-5"
    >
      <h2
        id="savings-plan-heading"
        className="text-sm font-semibold text-foreground"
      >
        Savings Plan Suggestion
      </h2>
      <p className="mt-1 text-xs text-foreground/50">
        Choose a plan that fits your savings style. The suggestion is based on
        your initial budget and can be applied directly.
      </p>

      <div
        ref={radioGroupRef}
        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
        role="radiogroup"
        aria-label="Savings plan options"
        onKeyDown={handleKeyDown}
      >
        {SAVINGS_PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.type;
          return (
            <div
              key={plan.type}
              role="radio"
              aria-checked={isSelected}
              aria-label={`${plan.label} - ${plan.description}${plan.type !== "custom" ? `, ${plan.savingsPercentage}% savings` : ""}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelectPlan(plan.type)}
              className={`cursor-pointer rounded-xl border p-3 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                isSelected
                  ? "border-accent-green bg-accent-green/5"
                  : "border-foreground/10 hover:border-foreground/20 hover:bg-foreground/[0.02]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {plan.label}
                  </p>
                  <p className="mt-0.5 text-xs text-foreground/50">
                    {plan.description}
                  </p>
                </div>
                {plan.type !== "custom" && (
                  <span className="shrink-0 rounded-full bg-foreground/5 px-2 py-0.5 text-xs font-medium text-foreground/70">
                    {plan.savingsPercentage}%
                  </span>
                )}
              </div>
              {isSelected && (
                <div className="mt-1.5 flex items-center gap-1">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-accent-green"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span className="text-xs font-medium text-accent-green">
                    Selected
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedPlanData?.type === "custom" && (
        <div className="mt-4 rounded-lg bg-foreground/[0.03] p-3">
          <p className="text-xs text-foreground/60">
            The custom plan keeps your manually set savings goal unchanged. Use
            &quot;Edit Budget&quot; to adjust it directly.
          </p>
        </div>
      )}

      {suggestedSavingsCents !== null && selectedPlanData && (
        <div className="mt-4 rounded-lg bg-foreground/[0.03] p-3">
          {applied ? (
            <div className="flex items-center gap-2">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-accent-green"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <p className="text-sm font-medium text-accent-green">
                Applied! Your savings goal is now{" "}
                {centsToDisplay(suggestedSavingsCents, currency)}.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs text-foreground/60">
                Based on your initial budget of{" "}
                <span className="font-medium text-foreground/80">
                  {centsToDisplay(baseBudgetCents, currency)}
                </span>
                , saving{" "}
                <span className="font-medium text-foreground/80">
                  {selectedPlanData.savingsPercentage}%
                </span>{" "}
                means setting aside:
              </p>
              <p className="mt-1 text-base font-semibold text-foreground">
                {centsToDisplay(suggestedSavingsCents, currency)}
              </p>

              {exceedsRemaining && (
                <p
                  className="mt-2 text-xs font-medium text-red-500"
                  role="alert"
                >
                  Warning: This savings goal exceeds your current remaining
                  budget of {centsToDisplay(totalRemainingCents, currency)}.
                  Reduce spending or choose a lower plan.
                </p>
              )}

              {onApplySavingsGoal && (
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={exceedsRemaining}
                  className="mt-3 rounded-lg bg-accent-green/90 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-accent-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-green disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent-green/90"
                  aria-label={`Apply savings goal of ${centsToDisplay(suggestedSavingsCents, currency)}`}
                >
                  Apply this savings goal
                </button>
              )}

              {goalDiffersFromSuggestion && (
                <p className="mt-2 text-[11px] text-foreground/50">
                  Your current savings goal (
                  {centsToDisplay(currentSavingsGoalCents, currency)}) differs
                  from this suggestion.
                </p>
              )}

              <p className="mt-2 text-[11px] text-foreground/40">
                Clicking apply will update your savings goal and recalculate
                your daily spending limit.
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
