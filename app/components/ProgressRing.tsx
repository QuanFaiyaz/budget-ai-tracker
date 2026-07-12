"use client";

interface ProgressRingProps {
  /** Percentage from 0 to 100+ */
  percentage: number;
  /** Size of the SVG in pixels */
  size?: number;
  /** Stroke width */
  strokeWidth?: number;
  /** Label shown in center */
  label?: string;
}

function getProgressColor(percentage: number): string {
  if (percentage <= 60) return "var(--accent-green)";
  if (percentage <= 80) return "var(--accent-yellow)";
  return "var(--accent-red)";
}

export default function ProgressRing({
  percentage,
  size = 120,
  strokeWidth = 8,
  label,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
  const offset = circumference - (clampedPercentage / 100) * circumference;
  const color = getProgressColor(percentage);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      role="progressbar"
      aria-valuenow={Math.round(clampedPercentage)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Budget consumed: ${Math.round(percentage)}%`}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        style={
          {
            "--ring-circumference": `${circumference}`,
            "--ring-offset": `${offset}`,
          } as React.CSSProperties
        }
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-foreground/10"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="progress-ring-circle transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-foreground">
          {Math.round(percentage)}%
        </span>
        {label && (
          <span className="text-xs text-foreground/60">{label}</span>
        )}
      </div>
    </div>
  );
}
