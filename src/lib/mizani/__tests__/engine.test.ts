import { describe, expect, it } from "vitest";
import { classifyMoroccanDescription, detectBankFromFilenameOrText } from "../categorizer";
import {
  buildFingerprint,
  computeDotationUsage,
  computeHealthScore,
  computeResteAVivre,
  computeSpendByCategory,
  detectBankFees,
  detectRecurringSubscriptions,
  effectiveCategoryBreakdown,
  reconcileStatement,
  validateCashAllocations,
} from "../engine";
import { SEED_ACCOUNTS, SEED_DARETS, SEED_FIXED_CHARGES, SEED_TRANSACTIONS } from "../seed";

describe("Mizani Core Financial Engine", () => {
  it("reconciles statement balances deterministically", () => {
    const ok = reconcileStatement(100_000, 145_000, [100_000, -35_000, -20_000]);
    expect(ok.reconciled).toBe(true);
    expect(ok.diffCentimes).toBe(0);

    const bad = reconcileStatement(100_000, 140_000, [100_000, -35_000, -20_000]);
    expect(bad.reconciled).toBe(false);
    expect(bad.diffCentimes).toBe(-5_000);
  });

  it("validates cash GAB allocations and prevents over-allocation", () => {
    const valid = validateCashAllocations(-100_000, [
      { amountCentimes: 40_000 },
      { amountCentimes: 25_000 },
    ]);
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.allocated).toBe(65_000);
      expect(valid.remainder).toBe(35_000);
    }

    const over = validateCashAllocations(-100_000, [
      { amountCentimes: 80_000 },
      { amountCentimes: 30_000 },
    ]);
    expect(over.ok).toBe(false);

    const credit = validateCashAllocations(50_000, [{ amountCentimes: 10_000 }]);
    expect(credit.ok).toBe(false);
  });

  it("overrides parent category when cash allocations exist without double counting", () => {
    const parts = effectiveCategoryBreakdown({
      amountCentimes: -100_000,
      categoryId: "cat-cash",
      allocations: [
        { id: "1", categoryId: "cat-groceries", amountCentimes: 60_000 },
        { id: "2", categoryId: "cat-dining", amountCentimes: 15_000 },
      ],
    });
    expect(parts).toHaveLength(3);
    const total = parts.reduce((s, p) => s + p.amountCentimes, 0);
    expect(total).toBe(-100_000);
    expect(parts.find((p) => p.categoryId === "cat-cash")?.amountCentimes).toBe(-25_000);
  });

  it("classifies Moroccan merchants, fees, and banks accurately", () => {
    expect(classifyMoroccanDescription("TPE MARJANE HAY HASSANI", -50_000).categoryId).toBe("cat-groceries");
    expect(classifyMoroccanDescription("STATION AFRIQUIA CASA", -30_000).categoryId).toBe("cat-transport");
    expect(classifyMoroccanDescription("COMMISSION TENUE DE COMPTE", -5_500).type).toBe("fee");
    expect(classifyMoroccanDescription("NETFLIX.COM AMSTERDAM", -11_500).isFxDotation).toBe(true);
    expect(classifyMoroccanDescription("RETRAIT GAB AWB", -80_000).type).toBe("cash_withdrawal");
    expect(detectBankFromFilenameOrText("releve_cih_dec2026.pdf")).toBe("cih");
    expect(detectBankFromFilenameOrText("extrait_bcp_chaabi.pdf")).toBe("bcp");
  });

  it("creates idempotent fingerprints for overlapping imports", () => {
    const a = buildFingerprint("cih", "2026-12-01", -9900, "NETFLIX.COM   EUR");
    const b = buildFingerprint("cih", "2026-12-01", -9900, "netflix.com eur");
    expect(a).toBe(b);
  });

  it("computes reste à vivre, fees, recurring subs, dotation, and health score on seed data", () => {
    const rav = computeResteAVivre({
      accounts: SEED_ACCOUNTS,
      fixedCharges: SEED_FIXED_CHARGES,
      darets: SEED_DARETS,
      dayOfMonth: 18,
      daysInMonth: 30,
    });
    expect(rav.totalBalanceCentimes).toBe(1_391_500);
    expect(rav.resteAVivreCentimes).toBeLessThan(rav.totalBalanceCentimes);
    expect(rav.dailyBudgetCentimes).toBeGreaterThan(0);

    const fees = detectBankFees(SEED_TRANSACTIONS, 3);
    expect(fees.totalCentimes).toBeGreaterThan(0);
    expect(fees.annualizedCentimes).toBeGreaterThan(fees.totalCentimes);

    const subs = detectRecurringSubscriptions(SEED_TRANSACTIONS);
    expect(subs.some((s) => s.merchant === "Netflix" && s.priceIncreased)).toBe(true);

    const fx = computeDotationUsage(SEED_TRANSACTIONS);
    expect(fx.ecommerceUsedCentimes).toBeGreaterThan(0);
    expect(fx.travelUsedCentimes).toBe(185_000);

    const spend = computeSpendByCategory(SEED_TRANSACTIONS);
    expect(spend.unallocatedCashCentimes).toBe(240_000);

    const score = computeHealthScore({
      moneyIn: 1_450_000,
      moneyOut: 900_000,
      annualizedFees: fees.annualizedCentimes,
      unallocatedCash: spend.unallocatedCashCentimes,
      resteAVivre: rav.resteAVivreCentimes,
    });
    expect(score).toBeGreaterThanOrEqual(15);
    expect(score).toBeLessThanOrEqual(99);
  });
});
