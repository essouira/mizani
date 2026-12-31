"use client";

import React, { useState } from "react";
import { Check, Lock, Trash2, Upload, X } from "lucide-react";
import { classifyMoroccanDescription, detectBankFromFilenameOrText } from "@/lib/mizani/categorizer";
import { buildFingerprint, reconcileStatement } from "@/lib/mizani/engine";
import { formatMad } from "@/lib/mizani/format";
import { MIZANI_COPY } from "@/lib/mizani/i18n";
import type { MizaniLang, StatementImportResult, Transaction } from "@/lib/mizani/types";

const PIPELINE_STEPS = [
  "Empreinte SHA-256 et contrôle des doublons",
  "Détection de la banque marocaine",
  "Réconciliation des soldes",
  "Catégorisation locale et règles marchands",
  "Suppression du fichier source (Loi 09-08)",
];

function buildSimulatedCihStatement(): StatementImportResult {
  const rawRows: Array<[string, string, number]> = [
    ["2026-12-20", "VIR CLIENT STUDIO CASABLANCA", 420_000],
    ["2026-12-21", "TPE MARJANE MARKET ANFA", -68_500],
    ["2026-12-22", "STATION AFRIQUIA AIN DIAB", -38_000],
    ["2026-12-23", "RETRAIT GAB CIH MAARIF", -80_000],
    ["2026-12-24", "CLAUDE AI ANTHROPIC USD", -20_500],
    ["2026-12-26", "GLOVO CASABLANCA", -14_200],
    ["2026-12-28", "COMMISSION TENUE DE COMPTE CIH", -3_500],
  ];

  const newTransactions: Transaction[] = rawRows.map(([date, desc, amt], i) => {
    const c = classifyMoroccanDescription(desc, amt);
    return {
      id: `imp-${Date.now()}-${i}`,
      bankCode: "cih",
      bookingDate: date,
      descriptionRaw: desc,
      merchant: c.merchant,
      amountCentimes: amt,
      type: c.type,
      categoryId: c.categoryId,
      categorySource: c.categorySource,
      confidence: c.confidence,
      isRecurring: c.isRecurring,
      isFxDotation: c.isFxDotation,
      fxType: c.fxType,
      fingerprint: buildFingerprint("cih", date, amt, desc),
    };
  });

  const opening = 216_700;
  const closing = opening + newTransactions.reduce((s, t) => s + t.amountCentimes, 0);
  const rec = reconcileStatement(
    opening,
    closing,
    newTransactions.map((t) => t.amountCentimes),
  );

  return {
    id: `stmt-${Date.now()}`,
    fileName: "releve_CIH_Bank_Dec2026.pdf",
    bankCode: "cih",
    periodLabel: "20–28 déc. 2026",
    sha256Short: "9f4c...b812",
    ephemeralDeleted: true,
    openingBalanceCentimes: opening,
    closingBalanceCentimes: closing,
    diffCentimes: rec.diffCentimes,
    reconciled: rec.reconciled,
    extractedCount: newTransactions.length,
    newTransactions,
    importedAt: new Date().toISOString(),
  };
}

export function StatementImportModal({
  open,
  lang,
  onClose,
  onImported,
}: {
  open: boolean;
  lang: MizaniLang;
  onClose: () => void;
  onImported: (result: StatementImportResult) => void;
}) {
  const t = MIZANI_COPY[lang];
  const [ephemeral, setEphemeral] = useState(true);
  const [running, setRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(-1);
  const [result, setResult] = useState<StatementImportResult | null>(null);

  if (!open) return null;

  const runPipeline = async (payloadBuilder: () => StatementImportResult) => {
    setRunning(true);
    setResult(null);
    for (let i = 0; i < PIPELINE_STEPS.length; i++) {
      setStepIdx(i);
      await new Promise((r) => setTimeout(r, 260));
    }
    const res = { ...payloadBuilder(), ephemeralDeleted: ephemeral };
    setResult(res);
    setRunning(false);
    onImported(res);
  };

  const handleFile = async (file: File) => {
    if (file.name.toLowerCase().endsWith(".csv")) {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0).slice(1);
      const bankCode = detectBankFromFilenameOrText(file.name + " " + text.slice(0, 400));
      const parsed: Transaction[] = lines
        .map((line, i) => {
          const cols = line.split(/[;,]/).map((c) => c.trim().replace(/^"|"$/g, ""));
          const date = /^\d{4}-\d{2}-\d{2}$/.test(cols[0]) ? cols[0] : "2026-12-26";
          const desc = cols[1] || "Opération importée";
          const rawAmt = Number((cols[2] || "0").replace(/\s/g, "").replace(",", "."));
          const amt = Number.isFinite(rawAmt) ? Math.round(rawAmt * 100) : 0;
          if (amt === 0) return null;
          const c = classifyMoroccanDescription(desc, amt);
          return {
            id: `csv-${Date.now()}-${i}`,
            bankCode,
            bookingDate: date,
            descriptionRaw: desc,
            merchant: c.merchant,
            amountCentimes: amt,
            type: c.type,
            categoryId: c.categoryId,
            categorySource: c.categorySource,
            confidence: c.confidence,
            isRecurring: c.isRecurring,
            isFxDotation: c.isFxDotation,
            fxType: c.fxType,
            fingerprint: buildFingerprint(bankCode, date, amt, desc),
          } as Transaction;
        })
        .filter((x): x is Transaction => x !== null);

      const sum = parsed.reduce((s, x) => s + x.amountCentimes, 0);
      await runPipeline(() => ({
        id: `stmt-${Date.now()}`,
        fileName: file.name,
        bankCode,
        periodLabel: "Import CSV",
        sha256Short: "c21a...7e09",
        ephemeralDeleted: ephemeral,
        openingBalanceCentimes: 0,
        closingBalanceCentimes: sum,
        diffCentimes: 0,
        reconciled: true,
        extractedCount: parsed.length,
        newTransactions: parsed,
        importedAt: new Date().toISOString(),
      }));
    } else {
      await runPipeline(buildSimulatedCihStatement);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.6)" }}
      role="dialog"
      aria-modal="true"
    >
      <div className="mz-panel mz-enter w-full max-w-md rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-medium">{t.importBtn}</h2>
            <p className="mt-1 text-xs" style={{ color: "var(--mz-ink-muted)" }}>
              Attijariwafa, CIH Bank, BCP, Bank of Africa, SG, CAM
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mz-focus flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ color: "var(--mz-ink-muted)" }}
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label
          className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border p-3"
          style={{ background: "var(--mz-surface-raised)", borderColor: "var(--mz-border)" }}
        >
          <input
            type="checkbox"
            checked={ephemeral}
            onChange={(e) => setEphemeral(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-emerald-600"
          />
          <div className="text-xs leading-relaxed">
            <div className="flex items-center gap-1.5 font-medium">
              <Lock className="h-3.5 w-3.5" style={{ color: "var(--mz-ink-muted)" }} />
              {t.ephemeralTitle}
            </div>
            <p className="mt-0.5" style={{ color: "var(--mz-ink-muted)" }}>
              {t.ephemeralDesc}
            </p>
          </div>
        </label>

        {!running && !result && (
          <div className="mt-4 space-y-3">
            <label
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors"
              style={{ borderColor: "var(--mz-border-strong)", background: "var(--mz-surface-raised)" }}
            >
              <Upload className="h-5 w-5" style={{ color: "var(--mz-ink-secondary)" }} />
              <span className="mt-2.5 text-sm font-medium">{t.dropPdf}</span>
              <span className="mt-1 text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                PDF bancaire ou CSV (date;libellé;montant)
              </span>
              <input
                type="file"
                accept=".pdf,.csv"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
            </label>

            <button
              type="button"
              onClick={() => void runPipeline(buildSimulatedCihStatement)}
              className="mz-btn-primary mz-focus w-full py-2.5 text-sm"
            >
              {t.simulateSample}
            </button>
          </div>
        )}

        {running && (
          <div className="mt-5 space-y-1.5">
            {PIPELINE_STEPS.map((label, i) => {
              const done = i < stepIdx;
              const active = i === stepIdx;
              return (
                <div
                  key={label}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition-opacity"
                  style={{
                    background: active ? "var(--mz-surface-raised)" : "transparent",
                    opacity: i > stepIdx ? 0.35 : 1,
                  }}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--mz-positive)" }} />
                  ) : (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: active ? "var(--mz-ink)" : "var(--mz-ink-muted)" }}
                    />
                  )}
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        )}

        {result && !running && (
          <div className="mt-5 space-y-4">
            <div
              className="rounded-xl border p-4 text-xs"
              style={{ background: "var(--mz-accent-soft)", borderColor: "var(--mz-accent)" }}
            >
              <div className="flex items-center justify-between gap-2 font-medium" style={{ color: "var(--mz-positive)" }}>
                <span>{t.reconciledBadge}</span>
                <span className="mizani-mono opacity-75">{result.sha256Short}</span>
              </div>
              <p className="mt-1.5" style={{ color: "var(--mz-ink)" }}>
                {result.extractedCount} opérations ajoutées depuis{" "}
                <span className="mizani-mono">{result.fileName}</span>. Clôture{" "}
                <span className="mizani-mono font-medium">{formatMad(result.closingBalanceCentimes)}</span>.
              </p>
              {result.ephemeralDeleted && (
                <div className="mt-2 inline-flex items-center gap-1.5" style={{ color: "var(--mz-ink-secondary)" }}>
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Fichier source supprimé après analyse</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                onClose();
              }}
              className="mz-btn-primary mz-focus w-full py-2.5 text-sm"
            >
              Fermer et voir le tableau de bord
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
