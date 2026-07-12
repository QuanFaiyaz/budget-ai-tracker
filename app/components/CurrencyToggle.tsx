"use client";

import type { Currency } from "@/app/types/budget";

interface CurrencyToggleProps {
  currency: Currency;
  onToggle: (currency: Currency) => void;
}

export default function CurrencyToggle({
  currency,
  onToggle,
}: CurrencyToggleProps) {
  const handleToggle = () => {
    onToggle(currency === "USD" ? "PHP" : "USD");
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleToggle();
    }
  };

  return (
    <div className="flex items-center gap-3">
      <span
        className={`text-sm font-medium transition-colors ${
          currency === "USD"
            ? "text-foreground"
            : "text-foreground/50"
        }`}
        aria-hidden="true"
      >
        USD ($)
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={currency === "PHP"}
        aria-label={`Currency toggle. Currently set to ${currency}. Press to switch to ${currency === "USD" ? "PHP" : "USD"}.`}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-foreground/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-foreground shadow-sm transition-transform ${
            currency === "PHP" ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
      <span
        className={`text-sm font-medium transition-colors ${
          currency === "PHP"
            ? "text-foreground"
            : "text-foreground/50"
        }`}
        aria-hidden="true"
      >
        PHP (&#8369;)
      </span>
    </div>
  );
}
