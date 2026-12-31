"use client";

import React from "react";

/** Minimal hairline radial score gauge — calm precision, zero glow. */
export function HealthScoreRing({
  score,
  label,
  size = 56,
}: {
  score: number;
  label: string;
  size?: number;
}) {
  const strokeWidth = 3.5;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  const color =
    score >= 75 ? "var(--mz-positive)" : score >= 55 ? "var(--mz-warning)" : "var(--mz-negative)";

  return (
    <div className="flex items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--mz-border-strong)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 480ms cubic-bezier(0.2, 0, 0, 1)" }}
          />
        </svg>
        <div className="mizani-mono absolute inset-0 flex items-center justify-center text-xs font-medium">
          {score}
        </div>
      </div>
      <div className="text-xs leading-snug">
        <div className="font-medium">{label}</div>
        <div style={{ color: "var(--mz-ink-muted)" }}>sur 100</div>
      </div>
    </div>
  );
}
