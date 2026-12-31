"use client";

import React, { useState } from "react";
import { formatMad, formatMonthShort } from "@/lib/mizani/format";
import type { MizaniLang, MonthlyPoint } from "@/lib/mizani/types";

/**
 * Quiet, architectural cashflow bar chart:
 * One accent series (income), one neutral comparison series (expenses),
 * hairline grid and mono labels. Zero glows or decorative gradients.
 */
export function CashflowSplineChart({
  points,
  lang,
  selectedMonth,
  onSelectMonth,
}: {
  points: MonthlyPoint[];
  lang: MizaniLang;
  selectedMonth: string | null;
  onSelectMonth: (month: string) => void;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-sm" style={{ color: "var(--mz-ink-muted)" }}>
        {lang === "ar" ? "لا توجد بيانات" : "Aucune donnée pour cette sélection"}
      </div>
    );
  }

  const width = 680;
  const height = 240;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 36;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxVal = Math.max(...points.flatMap((p) => [p.moneyIn, p.moneyOut]), 100_000) * 1.1;

  const xFor = (i: number) =>
    points.length === 1 ? padLeft + innerW / 2 : padLeft + (i / (points.length - 1)) * innerW;
  const yFor = (val: number) => padTop + innerH - (val / maxVal) * innerH;

  const barWidth = Math.min(28, Math.max(14, innerW / (points.length * 4)));
  const activeIdx = hoverIdx !== null ? hoverIdx : points.length - 1;
  const active = points[activeIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4" style={{ color: "var(--mz-ink-secondary)" }}>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-sm" style={{ background: "var(--mz-accent)" }} />
            {lang === "ar" ? "المداخيل" : "Entrées"}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-sm" style={{ background: "var(--mz-ink-muted)" }} />
            {lang === "ar" ? "المصاريف" : "Sorties"}
          </span>
        </div>

        {active && (
          <div className="mizani-mono flex items-center gap-4 text-xs">
            <span style={{ color: "var(--mz-ink-muted)" }}>{formatMonthShort(active.month, lang)}</span>
            <span style={{ color: "var(--mz-positive)" }}>{formatMad(active.moneyIn, { decimals: false })}</span>
            <span style={{ color: "var(--mz-ink-secondary)" }}>{formatMad(-active.moneyOut, { decimals: false })}</span>
            <span className="font-medium" style={{ color: active.net >= 0 ? "var(--mz-ink)" : "var(--mz-negative)" }}>
              Net {formatMad(active.net, { signed: true, decimals: false })}
            </span>
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-60 w-full select-none" role="img" aria-label="Flux financiers mensuels">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + innerH * t;
          const val = Math.round((1 - t) * maxVal);
          return (
            <g key={t}>
              <line x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.07" />
              <text
                x={padLeft - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="currentColor"
                opacity="0.45"
                className="mizani-mono"
              >
                {formatMad(val, { compact: true, decimals: false }).replace(" DH", "")}
              </text>
            </g>
          );
        })}

        {points.map((p, i) => {
          const cx = xFor(i);
          const isSelected = selectedMonth === p.month;
          const isHover = hoverIdx === i;
          const inY = yFor(p.moneyIn);
          const outY = yFor(p.moneyOut);
          const base = padTop + innerH;

          return (
            <g
              key={p.month}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectMonth(p.month)}
            >
              <rect
                x={cx - Math.max(barWidth * 1.8, 36)}
                y={padTop}
                width={Math.max(barWidth * 3.6, 72)}
                height={innerH + padBottom}
                fill="transparent"
              />

              {(isSelected || isHover) && (
                <rect
                  x={cx - barWidth - 10}
                  y={padTop}
                  width={barWidth * 2 + 20}
                  height={innerH}
                  rx="6"
                  fill="currentColor"
                  fillOpacity="0.035"
                />
              )}

              <rect
                x={cx - barWidth - 2}
                y={inY}
                width={barWidth}
                height={Math.max(2, base - inY)}
                rx="4"
                fill="var(--mz-accent)"
                fillOpacity={isSelected || isHover ? 0.95 : 0.62}
                style={{ transition: "fill-opacity 150ms ease" }}
              />

              <rect
                x={cx + 2}
                y={outY}
                width={barWidth}
                height={Math.max(2, base - outY)}
                rx="4"
                fill="var(--mz-ink-muted)"
                fillOpacity={isSelected || isHover ? 0.72 : 0.34}
                style={{ transition: "fill-opacity 150ms ease" }}
              />

              <text
                x={cx}
                y={height - 12}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSelected ? "600" : "400"}
                fill={isSelected ? "var(--mz-ink)" : "var(--mz-ink-muted)"}
                className="mizani-mono"
              >
                {formatMonthShort(p.month, lang)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
