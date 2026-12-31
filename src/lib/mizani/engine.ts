import { clamp, formatMad } from "./format";
import type {
  BankAccount,
  CashAllocation,
  DaretGroup,
  FeeSummaryItem,
  FixedCharge,
  MonthlyPoint,
  RecurringItem,
  Transaction,
} from "./types";

export const DOTATION_ECOMMERCE_LIMIT_CENTIMES = 15_000 * 100; // 15 000 DH
export const DOTATION_TRAVEL_LIMIT_CENTIMES = 100_000 * 100; // 100 000 DH

/** Pure deterministic fingerprint so overlapping statements never duplicate rows. */
export function buildFingerprint(
  bankCode: string,
  bookingDate: string,
  amountCentimes: number,
  descriptionRaw: string,
): string {
  const clean = descriptionRaw
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 28);
  return `${bankCode}:${bookingDate}:${amountCentimes}:${clean}`;
}

/** Mathematical reconciliation check: opening + sum(transactions) === closing. */
export function reconcileStatement(
  openingCentimes: number,
  closingCentimes: number,
  txAmountsCentimes: readonly number[],
): { expectedClosing: number; diffCentimes: number; reconciled: boolean } {
  const sum = txAmountsCentimes.reduce((acc, v) => acc + v, 0);
  const expectedClosing = openingCentimes + sum;
  const diffCentimes = closingCentimes - expectedClosing;
  return { expectedClosing, diffCentimes, reconciled: diffCentimes === 0 };
}

/** Pure cash allocation validator (invariant: sum(parts) <= |tx amount|, all positive ints). */
export function validateCashAllocations(
  transactionAmountCentimes: number,
  parts: readonly Pick<CashAllocation, "amountCentimes">[],
): { ok: true; total: number; allocated: number; remainder: number } | { ok: false; error: string } {
  if (!Number.isInteger(transactionAmountCentimes) || transactionAmountCentimes >= 0) {
    return { ok: false, error: "Seuls les débits (retraits) peuvent être ventilés." };
  }
  const total = Math.abs(transactionAmountCentimes);
  let allocated = 0;
  for (const part of parts) {
    if (!Number.isInteger(part.amountCentimes) || part.amountCentimes <= 0) {
      return { ok: false, error: "Chaque part doit être un montant positif entier." };
    }
    allocated += part.amountCentimes;
  }
  if (allocated > total) {
    return { ok: false, error: "Le total ventilé dépasse le montant du retrait." };
  }
  return { ok: true, total, allocated, remainder: total - allocated };
}

/** Breaks down a transaction into effective category shares (allocations override parent). */
export function effectiveCategoryBreakdown(
  tx: Pick<Transaction, "amountCentimes" | "categoryId" | "allocations">,
): Array<{ categoryId: string; amountCentimes: number; isAllocation: boolean }> {
  const sign = tx.amountCentimes < 0 ? -1 : 1;
  let remaining = Math.abs(tx.amountCentimes);
  const results: Array<{ categoryId: string; amountCentimes: number; isAllocation: boolean }> = [];

  for (const alloc of tx.allocations ?? []) {
    const take = Math.min(Math.max(alloc.amountCentimes, 0), remaining);
    if (take <= 0) continue;
    remaining -= take;
    results.push({
      categoryId: alloc.categoryId,
      amountCentimes: sign * take,
      isAllocation: true,
    });
  }

  if (remaining > 0) {
    results.push({
      categoryId: tx.categoryId,
      amountCentimes: sign * remaining,
      isAllocation: false,
    });
  }

  return results;
}

/** Computes "Vrai Reste à vivre" (Chhal baqi liya ?) until payday. */
export function computeResteAVivre(input: {
  accounts: readonly BankAccount[];
  fixedCharges: readonly FixedCharge[];
  darets: readonly DaretGroup[];
  dayOfMonth?: number;
  daysInMonth?: number;
}): {
  totalBalanceCentimes: number;
  remainingFixedCentimes: number;
  remainingDaretCentimes: number;
  resteAVivreCentimes: number;
  daysLeft: number;
  dailyBudgetCentimes: number;
} {
  const dayOfMonth = input.dayOfMonth ?? 18;
  const daysInMonth = input.daysInMonth ?? 30;
  const daysLeft = Math.max(1, daysInMonth - dayOfMonth + 1);

  const totalBalanceCentimes = input.accounts.reduce((s, a) => s + a.balanceCentimes, 0);
  const remainingFixedCentimes = input.fixedCharges
    .filter((c) => !c.isPaidThisMonth)
    .reduce((s, c) => s + c.amountCentimes, 0);
  const remainingDaretCentimes = input.darets
    .filter((d) => d.status === "active" && d.paidMonths < d.membersCount)
    .reduce((s, d) => s + Math.round(d.monthlyAmountCentimes * 0.5), 0); // next upcoming reserve

  const resteAVivreCentimes =
    totalBalanceCentimes - remainingFixedCentimes - remainingDaretCentimes;
  const dailyBudgetCentimes = Math.round(resteAVivreCentimes / daysLeft);

  return {
    totalBalanceCentimes,
    remainingFixedCentimes,
    remainingDaretCentimes,
    resteAVivreCentimes,
    daysLeft,
    dailyBudgetCentimes,
  };
}

/** Aggregates monthly cashflow series sorted chronologically. */
export function computeMonthlySeries(
  transactions: readonly Transaction[],
  fallbackClosingBalance = 0,
): MonthlyPoint[] {
  const byMonth = new Map<string, MonthlyPoint>();

  for (const tx of transactions) {
    const month = tx.bookingDate.slice(0, 7);
    const point = byMonth.get(month) ?? {
      month,
      moneyIn: 0,
      moneyOut: 0,
      net: 0,
      fees: 0,
      closingBalance: fallbackClosingBalance,
      transactionCount: 0,
    };
    if (tx.amountCentimes >= 0) {
      point.moneyIn += tx.amountCentimes;
    } else {
      point.moneyOut += Math.abs(tx.amountCentimes);
      if (tx.type === "fee") {
        point.fees += Math.abs(tx.amountCentimes);
      }
    }
    point.net = point.moneyIn - point.moneyOut;
    point.transactionCount += 1;
    if (typeof tx.balanceAfterCentimes === "number") {
      point.closingBalance = tx.balanceAfterCentimes;
    }
    byMonth.set(month, point);
  }

  return Array.from(byMonth.values()).sort((a, b) => a.month.localeCompare(b.month));
}

/** Aggregates spending by category (absolute centimes), honoring cash splits. */
export function computeSpendByCategory(
  transactions: readonly Transaction[],
): { totalCentimes: number; byCategory: Map<string, number>; unallocatedCashCentimes: number } {
  const byCategory = new Map<string, number>();
  let totalCentimes = 0;
  let unallocatedCashCentimes = 0;

  for (const tx of transactions) {
    if (tx.amountCentimes >= 0) continue;
    const parts = effectiveCategoryBreakdown(tx);
    for (const part of parts) {
      const mag = Math.abs(part.amountCentimes);
      totalCentimes += mag;
      byCategory.set(part.categoryId, (byCategory.get(part.categoryId) ?? 0) + mag);
      if (tx.type === "cash_withdrawal" && !part.isAllocation) {
        unallocatedCashCentimes += mag;
      }
    }
  }

  return { totalCentimes, byCategory, unallocatedCashCentimes };
}

/** Moroccan Bank Fee Hunter & Annual Projection. */
export function detectBankFees(
  transactions: readonly Transaction[],
  monthsCount: number,
): { totalCentimes: number; monthlyAvgCentimes: number; annualizedCentimes: number; items: FeeSummaryItem[] } {
  const safeMonths = Math.max(1, monthsCount);
  const buckets = new Map<string, { label: string; total: number; count: number }>();

  for (const tx of transactions) {
    if (tx.type !== "fee" || tx.amountCentimes >= 0) continue;
    const up = tx.descriptionRaw.toUpperCase();
    let key = "other_fee";
    let label = "Autres commissions & timbres";
    if (/TENUE|PACK/.test(up)) {
      key = "account_fee";
      label = "Tenue de compte / Pack";
    } else if (/AGIOS|INTERET/.test(up)) {
      key = "agios";
      label = "Agios & intérêts débiteurs";
    } else if (/CARTE|COTISATION/.test(up)) {
      key = "card_fee";
      label = "Cotisation carte bancaire";
    } else if (/RETRAIT|GAB|CONFRERE/.test(up)) {
      key = "atm_fee";
      label = "Retraits hors réseau";
    } else if (/SMS/.test(up)) {
      key = "sms_fee";
      label = "SMS Banking & alertes";
    }

    const current = buckets.get(key) ?? { label, total: 0, count: 0 };
    current.total += Math.abs(tx.amountCentimes);
    current.count += 1;
    buckets.set(key, current);
  }

  const items: FeeSummaryItem[] = Array.from(buckets.entries())
    .map(([key, v]) => ({
      key,
      label: v.label,
      totalCentimes: v.total,
      count: v.count,
      annualizedCentimes: Math.round((v.total / safeMonths) * 12),
    }))
    .sort((a, b) => b.totalCentimes - a.totalCentimes);

  const totalCentimes = items.reduce((s, i) => s + i.totalCentimes, 0);
  const monthlyAvgCentimes = Math.round(totalCentimes / safeMonths);
  const annualizedCentimes = monthlyAvgCentimes * 12;

  return { totalCentimes, monthlyAvgCentimes, annualizedCentimes, items };
}

/** Detects recurring subscriptions across months. */
export function detectRecurringSubscriptions(transactions: readonly Transaction[]): RecurringItem[] {
  const byMerchant = new Map<string, Transaction[]>();

  for (const tx of transactions) {
    if (tx.amountCentimes >= 0) continue;
    if (!tx.isRecurring && tx.categoryId !== "cat-subs") continue;
    const list = byMerchant.get(tx.merchant) ?? [];
    list.push(tx);
    byMerchant.set(tx.merchant, list);
  }

  const items: RecurringItem[] = [];
  for (const [merchant, list] of byMerchant.entries()) {
    const sorted = [...list].sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));
    const months = new Set(sorted.map((t) => t.bookingDate.slice(0, 7)));
    if (months.size < 2 && sorted[0].categoryId !== "cat-subs") continue;

    const avg = Math.round(
      sorted.reduce((s, t) => s + Math.abs(t.amountCentimes), 0) / sorted.length,
    );
    const last = sorted[sorted.length - 1];
    const first = sorted[0];
    const increased =
      sorted.length >= 2 && Math.abs(last.amountCentimes) > Math.abs(first.amountCentimes) * 1.04;

    const d = new Date(last.bookingDate + "T00:00:00");
    d.setMonth(d.getMonth() + 1);
    const nextEstimatedDate = d.toISOString().slice(0, 10);

    items.push({
      merchant,
      categoryId: last.categoryId,
      averageCentimes: avg,
      monthsDetected: months.size,
      lastDate: last.bookingDate,
      nextEstimatedDate,
      bankCode: last.bankCode,
      priceIncreased: increased,
    });
  }

  return items.sort((a, b) => b.averageCentimes - a.averageCentimes);
}

/** Computes Office des Changes FX dotation usage (E-commerce 15k DH / Travel 100k DH). */
export function computeDotationUsage(transactions: readonly Transaction[]): {
  ecommerceUsedCentimes: number;
  ecommerceLimitCentimes: number;
  travelUsedCentimes: number;
  travelLimitCentimes: number;
} {
  let ecommerceUsedCentimes = 0;
  let travelUsedCentimes = 0;

  for (const tx of transactions) {
    if (!tx.isFxDotation || tx.amountCentimes >= 0) continue;
    if (tx.fxType === "travel") {
      travelUsedCentimes += Math.abs(tx.amountCentimes);
    } else {
      ecommerceUsedCentimes += Math.abs(tx.amountCentimes);
    }
  }

  return {
    ecommerceUsedCentimes,
    ecommerceLimitCentimes: DOTATION_ECOMMERCE_LIMIT_CENTIMES,
    travelUsedCentimes,
    travelLimitCentimes: DOTATION_TRAVEL_LIMIT_CENTIMES,
  };
}

/** Computes Financial Health Score /100 for the instant "Waoh" diagnostic. */
export function computeHealthScore(input: {
  moneyIn: number;
  moneyOut: number;
  annualizedFees: number;
  unallocatedCash: number;
  resteAVivre: number;
}): number {
  let score = 70;
  const savingsRate = input.moneyIn > 0 ? (input.moneyIn - input.moneyOut) / input.moneyIn : 0;
  if (savingsRate >= 0.2) score += 18;
  else if (savingsRate >= 0.1) score += 10;
  else if (savingsRate < 0) score -= 22;

  if (input.annualizedFees > 150_000) score -= 12;
  else if (input.annualizedFees > 80_000) score -= 6;
  else score += 6;

  if (input.unallocatedCash > 150_000) score -= 8;
  else if (input.unallocatedCash === 0) score += 6;

  if (input.resteAVivre < 0) score -= 15;
  else if (input.resteAVivre > 200_000) score += 6;

  return clamp(Math.round(score), 15, 99);
}

/** Generates a ready-to-send Moroccan bank fee contestation letter (FR). */
export function buildContestationLetter(input: {
  bankName: string;
  totalFeesCentimes: number;
  annualizedCentimes: number;
  topFeeLabel: string;
}): string {
  return `Objet : Demande de révision et remboursement de frais bancaires — Compte ${input.bankName}

Madame, Monsieur,

Client fidèle de votre agence, j'ai procédé à l'audit de mes relevés bancaires récents via mon outil de gestion personnelle.

Je constate un cumul de frais et commissions s'élevant à ${formatMad(input.totalFeesCentimes)} sur la période analysée (soit une projection annuelle d'environ ${formatMad(input.annualizedCentimes)}), principalement au titre de : ${input.topFeeLabel}.

Je vous remercie de bien vouloir m'accorder une exonération commerciale / révision de mon pack tarifaire ainsi que le remboursement des commissions prélevées sans justification préalable.

Dans l'attente de votre retour rapide, veuillez agréer, Madame, Monsieur, l'expression de mes salutations distinguées.`;
}
