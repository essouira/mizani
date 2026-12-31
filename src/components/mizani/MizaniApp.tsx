"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Check,
  Copy,
  Layers,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Sun,
  Upload,
  Users,
} from "lucide-react";
import { CashflowSplineChart } from "./CashflowSplineChart";
import { HealthScoreRing } from "./HealthScoreRing";
import { MizaniStarMark } from "./MizaniStarMark";
import { StatementImportModal } from "./StatementImportModal";
import {
  buildContestationLetter,
  computeDotationUsage,
  computeHealthScore,
  computeMonthlySeries,
  computeResteAVivre,
  computeSpendByCategory,
  detectBankFees,
  detectRecurringSubscriptions,
  validateCashAllocations,
} from "@/lib/mizani/engine";
import { categoryLabel, formatDayMonth, formatMad, formatMonthShort } from "@/lib/mizani/format";
import { MIZANI_COPY } from "@/lib/mizani/i18n";
import {
  MIZANI_CATEGORIES,
  SEED_ACCOUNTS,
  SEED_DARETS,
  SEED_FIXED_CHARGES,
  SEED_TRANSACTIONS,
} from "@/lib/mizani/seed";
import type {
  BankAccount,
  BankCode,
  CashAllocation,
  DaretGroup,
  MizaniLang,
  MizaniTheme,
  StatementImportResult,
  Transaction,
} from "@/lib/mizani/types";

type TabId = "overview" | "fees" | "cash" | "daret" | "ledger";

export function MizaniApp() {
  const [lang, setLang] = useState<MizaniLang>("fr");
  const [theme, setTheme] = useState<MizaniTheme>("dark");
  const [tab, setTab] = useState<TabId>("overview");
  const [bankFilter, setBankFilter] = useState<BankCode>("all");
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const [accounts, setAccounts] = useState<BankAccount[]>(SEED_ACCOUNTS);
  const [transactions, setTransactions] = useState<Transaction[]>(SEED_TRANSACTIONS);
  const [darets, setDarets] = useState<DaretGroup[]>(SEED_DARETS);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedLetter, setCopiedLetter] = useState(false);

  const [activeCashTxId, setActiveCashTxId] = useState<string | null>(null);
  const [draftParts, setDraftParts] = useState<CashAllocation[]>([]);

  const [showDaretForm, setShowDaretForm] = useState(false);
  const [newDaretName, setNewDaretName] = useState("");
  const [newDaretAmt, setNewDaretAmt] = useState("1500");

  const t = MIZANI_COPY[lang];
  const isRtl = lang === "ar";

  const pushToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const filteredAccounts = useMemo(
    () => (bankFilter === "all" ? accounts : accounts.filter((a) => a.code === bankFilter)),
    [accounts, bankFilter],
  );

  const filteredTx = useMemo(
    () => (bankFilter === "all" ? transactions : transactions.filter((tx) => tx.bankCode === bankFilter)),
    [transactions, bankFilter],
  );

  const monthlySeries = useMemo(() => computeMonthlySeries(filteredTx), [filteredTx]);
  const activeMonth = selectedMonth ?? monthlySeries[monthlySeries.length - 1]?.month ?? null;
  const activeMonthTx = useMemo(
    () => (activeMonth ? filteredTx.filter((tx) => tx.bookingDate.startsWith(activeMonth)) : filteredTx),
    [filteredTx, activeMonth],
  );

  const spend = useMemo(() => computeSpendByCategory(activeMonthTx), [activeMonthTx]);
  const allSpend = useMemo(() => computeSpendByCategory(filteredTx), [filteredTx]);
  const fees = useMemo(
    () => detectBankFees(filteredTx, Math.max(1, monthlySeries.length)),
    [filteredTx, monthlySeries.length],
  );
  const recurring = useMemo(() => detectRecurringSubscriptions(filteredTx), [filteredTx]);
  const dotation = useMemo(() => computeDotationUsage(filteredTx), [filteredTx]);

  const rav = useMemo(
    () =>
      computeResteAVivre({
        accounts: filteredAccounts,
        fixedCharges:
          bankFilter === "all"
            ? SEED_FIXED_CHARGES
            : SEED_FIXED_CHARGES.filter((f) => f.bankCode === bankFilter),
        darets: bankFilter === "all" || bankFilter === "attijari" ? darets : [],
        dayOfMonth: 18,
        daysInMonth: 30,
      }),
    [filteredAccounts, bankFilter, darets],
  );

  const activeMonthPoint = monthlySeries.find((m) => m.month === activeMonth) ?? {
    moneyIn: 0,
    moneyOut: 0,
    net: 0,
  };

  const healthScore = useMemo(
    () =>
      computeHealthScore({
        moneyIn: activeMonthPoint.moneyIn,
        moneyOut: activeMonthPoint.moneyOut,
        annualizedFees: fees.annualizedCentimes,
        unallocatedCash: allSpend.unallocatedCashCentimes,
        resteAVivre: rav.resteAVivreCentimes,
      }),
    [activeMonthPoint.moneyIn, activeMonthPoint.moneyOut, fees.annualizedCentimes, allSpend.unallocatedCashCentimes, rav.resteAVivreCentimes],
  );

  const categoryBars = useMemo(() => {
    return Array.from(spend.byCategory.entries())
      .map(([catId, amount]) => {
        const cat = MIZANI_CATEGORIES.find((c) => c.id === catId);
        return {
          catId,
          label: categoryLabel(cat, lang),
          amount,
          pct: spend.totalCentimes > 0 ? Math.round((amount / spend.totalCentimes) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);
  }, [spend, lang]);

  const cashWithdrawals = useMemo(
    () =>
      filteredTx
        .filter((tx) => tx.type === "cash_withdrawal")
        .sort((a, b) => b.bookingDate.localeCompare(a.bookingDate)),
    [filteredTx],
  );

  const ledgerTx = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...filteredTx]
      .sort((a, b) => b.bookingDate.localeCompare(a.bookingDate))
      .filter((tx) => {
        if (!q) return true;
        return (
          tx.descriptionRaw.toLowerCase().includes(q) ||
          tx.merchant.toLowerCase().includes(q) ||
          tx.bookingDate.includes(q)
        );
      });
  }, [filteredTx, search]);

  const handleImported = (res: StatementImportResult) => {
    const existingFp = new Set(transactions.map((x) => x.fingerprint));
    const uniqueNew = res.newTransactions.filter((x) => !existingFp.has(x.fingerprint));
    if (uniqueNew.length > 0) {
      setTransactions((prev) => [...prev, ...uniqueNew]);
      setAccounts((prev) =>
        prev.map((a) =>
          a.code === res.bankCode
            ? {
                ...a,
                balanceCentimes:
                  a.balanceCentimes + uniqueNew.reduce((s, tx) => s + tx.amountCentimes, 0),
                lastStatementDate: "2026-12-29",
                status: "reconciled",
              }
            : a,
        ),
      );
      pushToast(`${uniqueNew.length} opérations réconciliées (0,00 DH d'écart)`);
    } else {
      pushToast("Aucun doublon importé");
    }
  };

  const handleRecategorize = (txId: string, newCatId: string) => {
    const target = transactions.find((x) => x.id === txId);
    if (!target) return;
    setTransactions((prev) =>
      prev.map((x) =>
        x.merchant === target.merchant
          ? { ...x, categoryId: newCatId, categorySource: "user", confidence: 1 }
          : x,
      ),
    );
    pushToast(`Règle mémorisée pour ${target.merchant}`);
  };

  const openCashSplitter = (tx: Transaction) => {
    setActiveCashTxId(tx.id);
    setDraftParts(tx.allocations ? [...tx.allocations] : []);
  };

  const addDraftPart = (tx: Transaction, catId: string, amountCentimes: number) => {
    const currentAllocated = draftParts.reduce((s, p) => s + p.amountCentimes, 0);
    const remaining = Math.abs(tx.amountCentimes) - currentAllocated;
    const take = Math.min(amountCentimes, remaining);
    if (take <= 0) return;
    const existing = draftParts.find((p) => p.categoryId === catId);
    if (existing) {
      setDraftParts(
        draftParts.map((p) =>
          p.categoryId === catId ? { ...p, amountCentimes: p.amountCentimes + take } : p,
        ),
      );
    } else {
      setDraftParts([
        ...draftParts,
        { id: `al-${Date.now()}-${catId}`, categoryId: catId, amountCentimes: take },
      ]);
    }
  };

  const saveCashSplit = (tx: Transaction) => {
    const check = validateCashAllocations(tx.amountCentimes, draftParts);
    if (!check.ok) {
      pushToast(check.error);
      return;
    }
    setTransactions((prev) =>
      prev.map((item) => (item.id === tx.id ? { ...item, allocations: draftParts } : item)),
    );
    setActiveCashTxId(null);
    pushToast("Ventilation enregistrée");
  };

  const handleCopyLetter = async () => {
    const text = buildContestationLetter({
      bankName:
        bankFilter === "all"
          ? "Attijariwafa / CIH / BCP"
          : accounts.find((b) => b.code === bankFilter)?.shortName ?? "Ma banque",
      totalFeesCentimes: fees.totalCentimes,
      annualizedCentimes: fees.annualizedCentimes,
      topFeeLabel: fees.items[0]?.label ?? "Tenue de compte",
    });
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedLetter(true);
    pushToast("Lettre copiée dans le presse-papiers");
    setTimeout(() => setCopiedLetter(false), 2400);
  };

  const handleCreateDaret = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(newDaretAmt) * 100);
    if (!newDaretName.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setDarets((prev) => [
      ...prev,
      {
        id: `daret-${Date.now()}`,
        name: newDaretName.trim(),
        monthlyAmountCentimes: amt,
        membersCount: 10,
        myTurnMonthIndex: 5,
        paidMonths: 1,
        startMonth: "2026-12",
        payoutMonthLabel: "Avril 2027",
        status: "active",
      },
    ]);
    setNewDaretName("");
    setShowDaretForm(false);
    pushToast("Daret ajoutée");
  };

  const navItems: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = [
    { id: "overview", label: t.navOverview, icon: LayoutDashboard },
    { id: "fees", label: t.navFees, icon: AlertCircle },
    { id: "cash", label: t.navCash, icon: Banknote },
    { id: "daret", label: t.navDaret, icon: Users },
    { id: "ledger", label: t.navLedger, icon: Layers },
  ];

  const ecommercePct = Math.min(100, Math.round((dotation.ecommerceUsedCentimes / dotation.ecommerceLimitCentimes) * 100));
  const travelPct = Math.min(100, Math.round((dotation.travelUsedCentimes / dotation.travelLimitCentimes) * 100));

  const pageTitle =
    tab === "overview"
      ? activeMonth
        ? formatMonthShort(activeMonth, lang)
        : "Déc 26"
      : navItems.find((n) => n.id === tab)?.label ?? "";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`mizani-root ${theme === "dark" ? "mizani-dark" : "mizani-light"}`}
    >
      <div className="flex min-h-screen">
        {/* Desktop Sidebar (248px fixed architectural rail) */}
        <aside
          className="hidden w-[248px] shrink-0 flex-col border-e p-4 lg:flex"
          style={{ background: "var(--mz-sidebar)", borderColor: "var(--mz-border)" }}
        >
          {/* Wordmark */}
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <MizaniStarMark className="h-5 w-5" stroke="var(--mz-ink)" />
            <span className="text-[15px] font-semibold tracking-tight">Mizani</span>
            <span className="mizani-mono ms-auto text-[11px]" style={{ color: "var(--mz-ink-muted)" }}>
              MAD
            </span>
          </div>

          {/* Primary Navigation */}
          <div className="mt-6">
            <p className="mb-2 px-2 text-xs" style={{ color: "var(--mz-ink-muted)" }}>
              {lang === "ar" ? "التنقل" : "Navigation"}
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`mz-nav-item mz-focus flex w-full items-center gap-2.5 px-2.5 text-[13px] font-medium ${
                      active ? "mz-nav-item-active" : ""
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    <span>{item.label}</span>
                    {item.id === "fees" && (
                      <span className="mizani-mono ms-auto text-[11px]" style={{ color: "var(--mz-negative)" }}>
                        {formatMad(fees.totalCentimes, { decimals: false }).replace(" DH", "")}
                      </span>
                    )}
                    {item.id === "cash" && allSpend.unallocatedCashCentimes > 0 && (
                      <span className="mizani-mono ms-auto text-[11px]" style={{ color: "var(--mz-warning)" }}>
                        {formatMad(allSpend.unallocatedCashCentimes, { decimals: false }).replace(" DH", "")}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Connected Accounts Filter */}
          <div className="mt-8">
            <p className="mb-2 px-2 text-xs" style={{ color: "var(--mz-ink-muted)" }}>
              {lang === "ar" ? "الحسابات البنكية" : "Comptes"}
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setBankFilter("all")}
                className={`mz-nav-item mz-focus flex w-full items-center justify-between px-2.5 text-[13px] ${
                  bankFilter === "all" ? "mz-nav-item-active" : ""
                }`}
              >
                <span>{t.allBanks}</span>
                <span className="mizani-mono text-[11px]" style={{ color: "var(--mz-ink-muted)" }}>
                  {accounts.length}
                </span>
              </button>
              {accounts.map((acc) => {
                const active = bankFilter === acc.code;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setBankFilter(acc.code)}
                    className={`mz-nav-item mz-focus flex w-full items-center justify-between px-2.5 text-[13px] ${
                      active ? "mz-nav-item-active" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          background: acc.status === "reconciled" ? "var(--mz-positive)" : "var(--mz-warning)",
                        }}
                      />
                      <span className="truncate">{acc.shortName}</span>
                    </span>
                    <span className="mizani-mono text-[11px]" style={{ color: "var(--mz-ink-muted)" }}>
                      {formatMad(acc.balanceCentimes, { compact: true, decimals: false }).replace(" DH", "")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Footer: Language, Theme & Signature */}
          <div className="mt-auto space-y-3 border-t pt-4" style={{ borderColor: "var(--mz-border)" }}>
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center rounded-lg border p-0.5 text-[11px]" style={{ borderColor: "var(--mz-border)", background: "var(--mz-surface)" }}>
                {(["fr", "da", "ar"] as MizaniLang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className="rounded-md px-2 py-1 font-medium uppercase transition-colors"
                    style={
                      lang === code
                        ? { background: "var(--mz-surface-active)", color: "var(--mz-ink)" }
                        : { color: "var(--mz-ink-muted)" }
                    }
                  >
                    {code === "ar" ? "ع" : code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setTheme((cur) => (cur === "dark" ? "light" : "dark"))}
                className="mz-focus flex h-8 w-8 items-center justify-center rounded-lg border"
                style={{ borderColor: "var(--mz-border)", background: "var(--mz-surface)", color: "var(--mz-ink-secondary)" }}
                aria-label="Basculer le thème"
              >
                {theme === "dark" ? <Sun className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />}
              </button>
            </div>
            <div className="flex items-center gap-2 px-2 text-[11px]" style={{ color: "var(--mz-ink-muted)" }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--mz-positive)" }} />
              <span className="mizani-mono">0,00 DH diff</span>
              <span className="ms-auto">Loi 09-08</span>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Calm Context Top Bar */}
          <header
            className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-8"
            style={{ background: "var(--mz-bg)", borderColor: "var(--mz-border)" }}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 lg:hidden">
                <MizaniStarMark className="h-5 w-5" stroke="var(--mz-ink)" />
              </div>
              <h1 className="text-lg font-medium tracking-tight">{pageTitle}</h1>
              <span
                className="mizani-mono hidden items-center gap-1.5 text-xs sm:inline-flex"
                style={{ color: "var(--mz-ink-muted)" }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--mz-positive)" }} />
                {t.reconciledBadge}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="mz-btn-primary mz-focus inline-flex h-9 items-center gap-2 px-3.5 text-xs"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.importBtn}</span>
              </button>
            </div>
          </header>

          {/* Content Container */}
          <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-6 px-4 py-6 pb-24 sm:px-8 lg:pb-10">
            {/* ===================== OVERVIEW ===================== */}
            {tab === "overview" && (
              <div className="mz-enter space-y-6">
                {/* Primary Figure + Rendered Physical Account Cards */}
                <section className="mz-panel rounded-2xl p-6">
                  <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div className="space-y-3">
                      <p className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                        {t.heroEyebrow}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-4">
                        <div className="mizani-mono text-4xl font-medium tracking-tight sm:text-5xl">
                          {formatMad(rav.resteAVivreCentimes)}
                        </div>
                        <span
                          className="mizani-mono rounded-md px-2 py-1 text-xs"
                          style={{ background: "var(--mz-accent-soft)", color: "var(--mz-positive)" }}
                        >
                          {formatMad(rav.dailyBudgetCentimes, { decimals: false })} / jour
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: "var(--mz-ink-secondary)" }}>
                        Solde{" "}
                        <span className="mizani-mono">{formatMad(rav.totalBalanceCentimes, { decimals: false })}</span>{" "}
                        moins{" "}
                        <span className="mizani-mono">
                          {formatMad(rav.remainingFixedCentimes + rav.remainingDaretCentimes, { decimals: false })}
                        </span>{" "}
                        de charges fixes et daret sur {rav.daysLeft} jours restants
                      </p>
                    </div>

                    <HealthScoreRing score={healthScore} label={t.healthScore} size={64} />
                  </div>

                  {/* Rendered Moroccan Account Cards (The deliberate visual moment) */}
                  <div className="mt-6 grid gap-3 border-t pt-5 sm:grid-cols-3" style={{ borderColor: "var(--mz-border)" }}>
                    {filteredAccounts.map((acc) => {
                      const cardClass =
                        acc.code === "attijari"
                          ? "mz-card-attijari"
                          : acc.code === "cih"
                            ? "mz-card-cih"
                            : "mz-card-bcp";
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setBankFilter((cur) => (cur === acc.code ? "all" : acc.code))}
                          className={`${cardClass} mz-focus flex flex-col justify-between rounded-xl p-4 text-start text-white transition-opacity hover:opacity-95`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-white/80">{acc.shortName}</span>
                            <span
                              className="h-4 w-6 rounded-[3px] border border-amber-200/30 bg-amber-200/15"
                              aria-hidden="true"
                            />
                          </div>
                          <div className="mt-6 space-y-1">
                            <div className="mizani-mono text-lg font-medium text-white">
                              {formatMad(acc.balanceCentimes)}
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-white/50">
                              <span className="mizani-mono">{acc.maskedRib}</span>
                              <span
                                className="inline-flex items-center gap-1"
                                style={{
                                  color: acc.status === "reconciled" ? "#34d399" : "#d4a054",
                                }}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{
                                    background: acc.status === "reconciled" ? "#34d399" : "#d4a054",
                                  }}
                                />
                                {acc.status === "reconciled" ? "0,00" : "À vérifier"}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3 Quiet Numeric Stat Cards (No decorative icons or mini charts) */}
                <section className="grid gap-4 sm:grid-cols-3">
                  <div className="mz-panel rounded-xl p-5">
                    <div className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                      {t.kpiOut}
                    </div>
                    <div className="mizani-mono mt-2 text-2xl font-medium">
                      {formatMad(-activeMonthPoint.moneyOut, { decimals: false })}
                    </div>
                    <div className="mizani-mono mt-1.5 text-xs" style={{ color: "var(--mz-ink-secondary)" }}>
                      Net {formatMad(activeMonthPoint.net, { signed: true, decimals: false })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTab("fees")}
                    className="mz-panel mz-focus rounded-xl p-5 text-start transition-colors hover:border-white/20"
                  >
                    <div className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                      {t.kpiFees}
                    </div>
                    <div className="mizani-mono mt-2 text-2xl font-medium" style={{ color: "var(--mz-negative)" }}>
                      {formatMad(fees.totalCentimes)}
                    </div>
                    <div className="mizani-mono mt-1.5 text-xs" style={{ color: "var(--mz-ink-secondary)" }}>
                      {formatMad(fees.annualizedCentimes, { decimals: false })} estimé / an
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab("cash")}
                    className="mz-panel mz-focus rounded-xl p-5 text-start transition-colors hover:border-white/20"
                  >
                    <div className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                      {t.kpiCash}
                    </div>
                    <div className="mizani-mono mt-2 text-2xl font-medium" style={{ color: "var(--mz-warning)" }}>
                      {formatMad(allSpend.unallocatedCashCentimes)}
                    </div>
                    <div className="mt-1.5 text-xs" style={{ color: "var(--mz-ink-secondary)" }}>
                      Ventiler les retraits GAB
                    </div>
                  </button>
                </section>

                {/* Asymmetric Data Row: 1 Big Chart (8 cols) + Ranked Category List (4 cols) */}
                <section className="grid gap-6 lg:grid-cols-12">
                  <div className="mz-panel rounded-2xl p-6 lg:col-span-8">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-sm font-medium">{t.flowTitle}</h2>
                      {selectedMonth && (
                        <button
                          type="button"
                          onClick={() => setSelectedMonth(null)}
                          className="mizani-mono text-xs"
                          style={{ color: "var(--mz-ink-muted)" }}
                        >
                          {formatMonthShort(selectedMonth, lang)} ×
                        </button>
                      )}
                    </div>
                    <CashflowSplineChart
                      points={monthlySeries}
                      lang={lang}
                      selectedMonth={activeMonth}
                      onSelectMonth={(m) => setSelectedMonth((cur) => (cur === m ? null : m))}
                    />
                  </div>

                  <div className="mz-panel rounded-2xl p-6 lg:col-span-4">
                    <h2 className="mb-4 text-sm font-medium">{t.categoriesTitle}</h2>
                    <div className="space-y-4">
                      {categoryBars.map((bar, idx) => (
                        <div key={bar.catId} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span style={{ color: idx === 0 ? "var(--mz-ink)" : "var(--mz-ink-secondary)" }}>
                              {bar.label}
                            </span>
                            <span className="mizani-mono">
                              {formatMad(bar.amount, { decimals: false })}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--mz-surface-raised)" }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(3, bar.pct)}%`,
                                background: idx === 0 ? "var(--mz-accent)" : "var(--mz-ink-muted)",
                                opacity: idx === 0 ? 1 : 0.45,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Office des Changes Dotation Strip */}
                <section className="mz-panel rounded-2xl p-6">
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-sm font-medium">{t.dotationTitle}</h2>
                    <span className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>{t.dotationSub}</span>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span>{t.ecommerce}</span>
                        <span className="mizani-mono" style={{ color: "var(--mz-ink-secondary)" }}>
                          {formatMad(dotation.ecommerceUsedCentimes, { decimals: false })} / 15 000 DH
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--mz-surface-raised)" }}>
                        <div className="h-full rounded-full" style={{ width: `${Math.max(2, ecommercePct)}%`, background: "var(--mz-accent)" }} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span>{t.travel}</span>
                        <span className="mizani-mono" style={{ color: "var(--mz-ink-secondary)" }}>
                          {formatMad(dotation.travelUsedCentimes, { decimals: false })} / 100 000 DH
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--mz-surface-raised)" }}>
                        <div className="h-full rounded-full" style={{ width: `${Math.max(2, travelPct)}%`, background: "var(--mz-warning)" }} />
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ===================== FEES & SUBS ===================== */}
            {tab === "fees" && (
              <div className="mz-enter space-y-6">
                <div className="mz-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
                  <div>
                    <p className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>{t.feesSub}</p>
                    <div className="mizani-mono mt-1.5 text-3xl font-medium" style={{ color: "var(--mz-negative)" }}>
                      {formatMad(fees.annualizedCentimes, { decimals: false })} / an
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyLetter()}
                    className="mz-btn-primary mz-focus inline-flex h-9 items-center gap-2 px-4 text-xs"
                  >
                    {copiedLetter ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedLetter ? t.copied : t.copyLetter}
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="mz-panel rounded-2xl p-6">
                    <h2 className="mb-4 text-sm font-medium">{t.feesTitle}</h2>
                    <div className="divide-y" style={{ borderColor: "var(--mz-border)" }}>
                      {fees.items.map((item) => (
                        <div key={item.key} className="flex items-center justify-between py-3 text-sm">
                          <div>
                            <div>{item.label}</div>
                            <div className="mizani-mono text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                              {item.count} prélèvements, {formatMad(item.annualizedCentimes, { decimals: false })} / an
                            </div>
                          </div>
                          <div className="mizani-mono font-medium" style={{ color: "var(--mz-negative)" }}>
                            {formatMad(-item.totalCentimes)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mz-panel rounded-2xl p-6">
                    <h2 className="mb-4 text-sm font-medium">{t.subsTitle}</h2>
                    <div className="divide-y" style={{ borderColor: "var(--mz-border)" }}>
                      {recurring.map((sub) => (
                        <div key={sub.merchant} className="flex items-center justify-between py-3 text-sm">
                          <div>
                            <div className="flex items-center gap-2">
                              <span>{sub.merchant}</span>
                              {sub.priceIncreased && (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[11px]"
                                  style={{ background: "var(--mz-negative-soft)", color: "var(--mz-negative)" }}
                                >
                                  {t.priceUp}
                                </span>
                              )}
                            </div>
                            <div className="mizani-mono text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                              Prochain le {formatDayMonth(sub.nextEstimatedDate, lang)}
                            </div>
                          </div>
                          <div className="mizani-mono font-medium">
                            {formatMad(sub.averageCentimes)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===================== CASH SPLIT ===================== */}
            {tab === "cash" && (
              <div className="mz-enter space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <p className="text-sm" style={{ color: "var(--mz-ink-secondary)" }}>{t.cashSub}</p>
                  <div className="mizani-mono text-sm" style={{ color: "var(--mz-warning)" }}>
                    {t.unallocated}: {formatMad(allSpend.unallocatedCashCentimes)}
                  </div>
                </div>

                <div className="mz-panel divide-y rounded-2xl" style={{ borderColor: "var(--mz-border)" }}>
                  {cashWithdrawals.map((tx) => {
                    const total = Math.abs(tx.amountCentimes);
                    const allocated = (tx.allocations ?? []).reduce((s, a) => s + a.amountCentimes, 0);
                    const rem = total - allocated;
                    const isEditing = activeCashTxId === tx.id;
                    const draftSum = draftParts.reduce((s, p) => s + p.amountCentimes, 0);
                    const draftRem = total - draftSum;

                    return (
                      <div key={tx.id} className="p-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <div className="mizani-mono flex items-center gap-3 text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                              <span>{formatDayMonth(tx.bookingDate, lang)}</span>
                              <span className="uppercase">{tx.bankCode}</span>
                              <span style={{ color: rem === 0 ? "var(--mz-positive)" : "var(--mz-warning)" }}>
                                {rem === 0 ? "Ventilé" : `Reste ${formatMad(rem, { decimals: false })}`}
                              </span>
                            </div>
                            <p dir="auto" className="mt-1 text-sm font-medium">{tx.descriptionRaw}</p>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="mizani-mono text-base font-medium">{formatMad(tx.amountCentimes)}</span>
                            <button
                              type="button"
                              onClick={() => (isEditing ? setActiveCashTxId(null) : openCashSplitter(tx))}
                              className="mz-btn-secondary mz-focus h-8 px-3 text-xs"
                            >
                              {isEditing ? "Fermer" : "Ventiler"}
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <div className="mt-4 space-y-4 border-t pt-4" style={{ borderColor: "var(--mz-border)" }}>
                            <div className="mizani-mono flex justify-between text-xs" style={{ color: "var(--mz-ink-secondary)" }}>
                              <span>Ventilé {formatMad(draftSum)}</span>
                              <span>Reste {formatMad(draftRem)}</span>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                              {["cat-groceries", "cat-dining", "cat-transport", "cat-other"].map((cid) => {
                                const cat = MIZANI_CATEGORIES.find((c) => c.id === cid);
                                return (
                                  <div key={cid} className="rounded-xl border p-3" style={{ background: "var(--mz-surface-raised)", borderColor: "var(--mz-border)" }}>
                                    <div className="text-xs font-medium">{categoryLabel(cat, lang)}</div>
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                      {[10_000, 20_000, 50_000].map((v) => (
                                        <button
                                          key={v}
                                          type="button"
                                          onClick={() => addDraftPart(tx, cid, v)}
                                          className="mz-input mizani-mono px-2 py-1 text-[11px]"
                                        >
                                          +{v / 100}
                                        </button>
                                      ))}
                                      <button
                                        type="button"
                                        onClick={() => addDraftPart(tx, cid, draftRem)}
                                        className="mz-input px-2 py-1 text-[11px]"
                                        style={{ color: "var(--mz-positive)" }}
                                      >
                                        Reste
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {draftParts.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {draftParts.map((p) => {
                                  const cat = MIZANI_CATEGORIES.find((c) => c.id === p.categoryId);
                                  return (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => setDraftParts(draftParts.filter((x) => x.id !== p.id))}
                                      className="mizani-mono rounded-md border px-2.5 py-1 text-xs"
                                      style={{ borderColor: "var(--mz-border-strong)" }}
                                    >
                                      {categoryLabel(cat, lang)} {formatMad(p.amountCentimes, { decimals: false })} ×
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => saveCashSplit(tx)}
                              className="mz-btn-primary mz-focus h-9 px-4 text-xs"
                            >
                              {t.saveSplit}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===================== DARET ===================== */}
            {tab === "daret" && (
              <div className="mz-enter space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm" style={{ color: "var(--mz-ink-secondary)" }}>{t.daretSub}</p>
                  <button
                    type="button"
                    onClick={() => setShowDaretForm((v) => !v)}
                    className="mz-btn-primary mz-focus inline-flex h-9 items-center gap-2 px-3.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.addDaret}
                  </button>
                </div>

                {showDaretForm && (
                  <form onSubmit={handleCreateDaret} className="mz-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-4">
                    <input
                      value={newDaretName}
                      onChange={(e) => setNewDaretName(e.target.value)}
                      placeholder="Nom de la Daret"
                      className="mz-input px-3 py-2 text-sm sm:col-span-2"
                    />
                    <input
                      type="number"
                      value={newDaretAmt}
                      onChange={(e) => setNewDaretAmt(e.target.value)}
                      placeholder="DH / mois"
                      className="mz-input mizani-mono px-3 py-2 text-sm"
                    />
                    <button type="submit" className="mz-btn-primary h-9 px-4 text-xs">
                      Créer
                    </button>
                  </form>
                )}

                <div className="grid gap-5 md:grid-cols-2">
                  {darets.map((d) => {
                    const pot = d.monthlyAmountCentimes * d.membersCount;
                    const pct = Math.min(100, Math.round((d.paidMonths / d.membersCount) * 100));
                    return (
                      <div key={d.id} className="mz-panel rounded-2xl p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="mizani-mono text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                              Tour {d.myTurnMonthIndex} sur {d.membersCount}
                            </div>
                            <h3 className="mt-1 text-base font-medium">{d.name}</h3>
                            <p className="mt-0.5 text-xs" style={{ color: "var(--mz-ink-secondary)" }}>
                              {t.payoutIn}: {d.payoutMonthLabel}
                            </p>
                          </div>
                          <div className="mizani-mono text-end text-lg font-medium">
                            {formatMad(pot, { decimals: false })}
                          </div>
                        </div>

                        <div className="mt-5 space-y-2">
                          <div className="mizani-mono flex justify-between text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                            <span>{d.paidMonths}/{d.membersCount} mois payés</span>
                            <span>{formatMad(d.monthlyAmountCentimes, { decimals: false })} / mois</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--mz-surface-raised)" }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--mz-accent)" }} />
                          </div>
                        </div>

                        <div className="mt-5 flex justify-end">
                          <button
                            type="button"
                            disabled={d.paidMonths >= d.membersCount}
                            onClick={() => {
                              setDarets((prev) =>
                                prev.map((x) =>
                                  x.id === d.id
                                    ? { ...x, paidMonths: Math.min(x.membersCount, x.paidMonths + 1) }
                                    : x,
                                ),
                              );
                              pushToast(`Cotisation enregistrée pour ${d.name}`);
                            }}
                            className="mz-btn-secondary mz-focus inline-flex h-8 items-center gap-1.5 px-3 text-xs disabled:opacity-40"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {t.markPaid}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===================== LEDGER ===================== */}
            {tab === "ledger" && (
              <div className="mz-enter space-y-4">
                <div className="relative max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2" style={{ color: "var(--mz-ink-muted)" }} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher"
                    className="mz-input h-9 w-full ps-9 pe-3 text-sm"
                  />
                </div>

                <div className="mz-panel overflow-x-auto rounded-2xl">
                  <table className="w-full min-w-[680px] text-start text-sm">
                    <thead>
                      <tr className="border-b text-xs" style={{ borderColor: "var(--mz-border)", color: "var(--mz-ink-muted)" }}>
                        <th className="px-5 py-3 text-start font-medium">Date</th>
                        <th className="px-5 py-3 text-start font-medium">Opération</th>
                        <th className="px-5 py-3 text-start font-medium">Banque</th>
                        <th className="px-5 py-3 text-start font-medium">Catégorie</th>
                        <th className="px-5 py-3 text-end font-medium">Montant</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: "var(--mz-border)" }}>
                      {ledgerTx.slice(0, 40).map((tx) => (
                        <tr key={tx.id} className="transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.02]">
                          <td className="mizani-mono px-5 py-3 text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                            {formatDayMonth(tx.bookingDate, lang)}
                          </td>
                          <td className="px-5 py-3">
                            <div dir="auto" className="text-[13px] font-medium">{tx.descriptionRaw}</div>
                            <div className="text-xs" style={{ color: "var(--mz-ink-muted)" }}>
                              {tx.categorySource === "user" ? "Confirmé par vous" : `Confiance ${Math.round(tx.confidence * 100)}%`}
                            </div>
                          </td>
                          <td className="mizani-mono px-5 py-3 text-xs uppercase" style={{ color: "var(--mz-ink-secondary)" }}>
                            {tx.bankCode}
                          </td>
                          <td className="px-5 py-3">
                            <select
                              value={tx.categoryId}
                              onChange={(e) => handleRecategorize(tx.id, e.target.value)}
                              className="mz-input h-8 px-2.5 text-xs"
                            >
                              {MIZANI_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {categoryLabel(c, lang)}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td
                            className="mizani-mono px-5 py-3 text-end text-[13px] font-medium"
                            style={{
                              color:
                                tx.amountCentimes >= 0
                                  ? "var(--mz-positive)"
                                  : tx.type === "fee"
                                    ? "var(--mz-negative)"
                                    : "var(--mz-ink)",
                            }}
                          >
                            {formatMad(tx.amountCentimes, { signed: true })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t px-2 py-2 lg:hidden"
        style={{ background: "var(--mz-sidebar)", borderColor: "var(--mz-border)" }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="flex flex-col items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]"
              style={{ color: active ? "var(--mz-ink)" : "var(--mz-ink-muted)" }}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
              <span className="truncate">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Quiet Toast */}
      {toast && (
        <div
          className="mz-panel mz-enter fixed end-5 bottom-16 z-50 rounded-lg px-4 py-2.5 text-xs font-medium lg:bottom-5"
          style={{ borderColor: "var(--mz-border-strong)" }}
        >
          {toast}
        </div>
      )}

      <StatementImportModal
        open={importOpen}
        lang={lang}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />
    </div>
  );
}
