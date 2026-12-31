import React from "react";

/** Flat geometric 8-point Moroccan star mark (no glow, single color). */
export function MizaniStarMark({
  className = "h-5 w-5",
  stroke = "currentColor",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="8.5" y="8.5" width="15" height="15" rx="2" stroke={stroke} strokeWidth="1.75" />
      <rect
        x="8.5"
        y="8.5"
        width="15"
        height="15"
        rx="2"
        stroke={stroke}
        strokeWidth="1.75"
        transform="rotate(45 16 16)"
      />
      <circle cx="16" cy="16" r="2" fill={stroke} />
    </svg>
  );
}
