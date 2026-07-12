"use client";

import { useState, useCallback } from "react";

const ONBOARDING_KEY = "onboarding-seen";

interface OnboardingStep {
  title: string;
  description: string;
  icon: string;
}

const steps: OnboardingStep[] = [
  {
    title: "Daily Limit Display",
    description:
      "Your daily spending limit is calculated automatically based on your remaining budget, savings goal, and end date. Stay within this amount each day to reach your goals.",
    icon: "📊",
  },
  {
    title: "Transaction Entry",
    description:
      "Log your expenses and income easily. Use the quick-add buttons for common amounts, or enter a custom value. Track every transaction to stay on top of your spending.",
    icon: "💳",
  },
  {
    title: "Data Management",
    description:
      "Export your budget data as a backup, or import previous budgets. Your data is stored locally on your device for privacy and quick access.",
    icon: "📁",
  },
];

function getInitialVisibility(): boolean {
  if (typeof window === "undefined") return false;
  const seen = window.localStorage.getItem(ONBOARDING_KEY);
  return seen !== "true";
}

export default function OnboardingOverlay() {
  const [isVisible, setIsVisible] = useState(getInitialVisibility);
  const [currentStep, setCurrentStep] = useState(0);

  const dismiss = useCallback(() => {
    setIsVisible(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ONBOARDING_KEY, "true");
    }
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      dismiss();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!isVisible) {
    return null;
  }

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={dismiss}
        aria-hidden="true"
      />

      {/* Modal content */}
      <div className="glass-card relative z-10 w-full max-w-sm p-6 text-center">
        {/* Skip button */}
        <button
          type="button"
          onClick={dismiss}
          className="absolute top-3 right-3 text-xs text-foreground/50 hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          aria-label="Skip onboarding"
        >
          Skip
        </button>

        {/* Step icon */}
        <div className="text-4xl mb-4" aria-hidden="true">
          {step.icon}
        </div>

        {/* Step content */}
        <h2
          id="onboarding-title"
          className="text-lg font-semibold text-foreground mb-2"
        >
          {step.title}
        </h2>
        <p className="text-sm text-foreground/70 leading-relaxed">
          {step.description}
        </p>

        {/* Dot indicators */}
        <div
          className="flex items-center justify-center gap-2 mt-5"
          aria-label={`Step ${currentStep + 1} of ${steps.length}`}
        >
          {steps.map((_, index) => (
            <span
              key={index}
              className={`h-2 w-2 rounded-full transition-colors ${
                index === currentStep
                  ? "bg-foreground"
                  : "bg-foreground/20"
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between mt-5 gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="rounded-lg border border-foreground/20 px-4 py-2 text-sm font-medium text-foreground transition-opacity hover:bg-foreground/5 disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {isLastStep ? "Done" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
