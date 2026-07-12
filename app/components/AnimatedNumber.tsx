"use client";

import { useEffect, useRef, useState } from "react";
import type { Currency } from "@/app/types/budget";
import { centsToDisplay } from "@/app/lib/calculator";

interface AnimatedNumberProps {
  value: number;
  currency: Currency;
  className?: string;
  ariaLabel?: string;
}

export default function AnimatedNumber({
  value,
  currency,
  className = "",
  ariaLabel,
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousValueRef = useRef(value);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const previousValue = previousValueRef.current;
    previousValueRef.current = value;

    if (previousValue === value) return;

    const startTime = performance.now();
    const duration = 500;
    const startValue = previousValue;
    const endValue = value;

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);

      setDisplayValue(current);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    }

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [value]);

  return (
    <span className={className} aria-label={ariaLabel}>
      {centsToDisplay(displayValue, currency)}
    </span>
  );
}
