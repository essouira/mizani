import { buildFingerprint } from "./engine";
import type { BankAccount, Category, DaretGroup, FixedCharge, Transaction } from "./types";

export const MIZANI_CATEGORIES: Category[] = [
  { id: "cat-groceries", slug: "groceries", nameFr: "Courses & Marché", nameDa: "Tqadya & Hanout", nameAr: "التقدية والمواد الغذائية", kind: "expense", color: "#10F2A3", monthlyBudgetCentimes: 220_000 },
  { id: "cat-housing", slug: "housing", nameFr: "Loyer & Crédit", nameDa: "Kra & Traite", nameAr: "الكراء والقرض", kind: "expense", color: "#E6B85C", monthlyBudgetCentimes: 450_000 },
  { id: "cat-transport", slug: "transport", nameFr: "Transport & Carburant", nameDa: "Essence & Transport", nameAr: "النقل والوقود", kind: "expense", color: "#38BDF8", monthlyBudgetCentimes: 95_000 },
  { id: "cat-utilities", slug: "utilities", nameFr: "Factures & Télécoms", nameDa: "Dowe, Ma & Télécom", nameAr: "الفواتير والاتصالات", kind: "expense", color: "#A78BFA", monthlyBudgetCentimes: 70_000 },
  { id: "cat-dining", slug: "dining", nameFr: "Cafés & Sorties", nameDa: "9hawi & Resto", nameAr: "المقاهي والمطاعم", kind: "expense", color: "#FB923C", monthlyBudgetCentimes: 80_000 },
  { id: "cat-subs", slug: "subs", nameFr: "Abonnements & SaaS", nameDa: "Abonnements", nameAr: "الاشتراكات الشهرية", kind: "expense", color: "#F472B6", monthlyBudgetCentimes: 45_000 },
  { id: "cat-shopping", slug: "shopping", nameFr: "Shopping & Voyage", nameDa: "Chra & Safar", nameAr: "التسوق والسفر", kind: "expense", color: "#60A5FA", monthlyBudgetCentimes: 100_000 },
  { id: "cat-cash", slug: "cash", nameFr: "Cash GAB (à ventiler)", nameDa: "Cash GAB", nameAr: "سحب نقدي (GAB)", kind: "expense", color: "#FBBF24" },
  { id: "cat-daret", slug: "daret", nameFr: "Daret (Tontine)", nameDa: "Daret", nameAr: "دارت", kind: "expense", color: "#E6B85C" },
  { id: "cat-fees", slug: "fees", nameFr: "Frais bancaires", nameDa: "Frais d'la banque", nameAr: "الرسوم البنكية", kind: "expense", color: "#FF5E6C" },
  { id: "cat-salary", slug: "salary", nameFr: "Revenus & Salaire", nameDa: "Khalssa & M'dakhil", nameAr: "الراتب والمداخيل", kind: "income", color: "#10F2A3" },
  { id: "cat-other", slug: "other", nameFr: "Autres dépenses", nameDa: "Hwayej khrin", nameAr: "مصاريف أخرى", kind: "expense", color: "#94A3B8" },
];

export const SEED_ACCOUNTS: BankAccount[] = [
  {
    id: "acc-attijari",
    code: "attijari",
    name: "Attijariwafa bank",
    shortName: "Attijariwafa",
    maskedRib: "007 780 **** 4912",
    accent: "#E6B85C",
    balanceCentimes: 785_000, // 7 850,00 DH
    lastStatementDate: "2026-12-28",
    status: "reconciled",
    diffCentimes: 0,
  },
  {
    id: "acc-cih",
    code: "cih",
    name: "CIH Bank (Code 30 / Pro)",
    shortName: "CIH Bank",
    maskedRib: "230 780 **** 8841",
    accent: "#38BDF8",
    balanceCentimes: 412_000, // 4 120,00 DH
    lastStatementDate: "2026-12-29",
    status: "reconciled",
    diffCentimes: 0,
  },
  {
    id: "acc-bcp",
    code: "bcp",
    name: "Banque Populaire (BCP)",
    shortName: "BCP",
    maskedRib: "101 780 **** 2034",
    accent: "#10F2A3",
    balanceCentimes: 194_500, // 1 945,00 DH
    lastStatementDate: "2026-12-25",
    status: "needs_review",
    diffCentimes: 0,
  },
];

export const SEED_FIXED_CHARGES: FixedCharge[] = [
  { id: "fc-1", label: "Loyer Maarif Casablanca", amountCentimes: 380_000, dueDay: 1, categoryId: "cat-housing", bankCode: "attijari", isPaidThisMonth: true },
  { id: "fc-2", label: "Traite Crédit Auto", amountCentimes: 215_000, dueDay: 25, categoryId: "cat-housing", bankCode: "attijari", isPaidThisMonth: false },
  { id: "fc-3", label: "Fibre Maroc Telecom + Mobile", amountCentimes: 49_900, dueDay: 28, categoryId: "cat-utilities", bankCode: "cih", isPaidThisMonth: false },
  { id: "fc-4", label: "Lydec (Eau & Électricité)", amountCentimes: 38_500, dueDay: 27, categoryId: "cat-utilities", bankCode: "attijari", isPaidThisMonth: false },
  { id: "fc-5", label: "Netflix + Spotify + Cloud IA", amountCentimes: 41_500, dueDay: 29, categoryId: "cat-subs", bankCode: "cih", isPaidThisMonth: false },
];

export const SEED_DARETS: DaretGroup[] = [
  {
    id: "daret-1",
    name: "Daret Collègues Casa Tech",
    monthlyAmountCentimes: 200_000, // 2 000 DH
    membersCount: 10,
    myTurnMonthIndex: 6,
    paidMonths: 4,
    startMonth: "2026-09",
    payoutMonthLabel: "Février 2027",
    status: "active",
  },
  {
    id: "daret-2",
    name: "Daret Famille (Aïd / Vacances)",
    monthlyAmountCentimes: 100_000, // 1 000 DH
    membersCount: 12,
    myTurnMonthIndex: 9,
    paidMonths: 4,
    startMonth: "2026-09",
    payoutMonthLabel: "Mai 2027",
    status: "active",
  },
];

function mkTx(
  id: string,
  bankCode: "attijari" | "cih" | "bcp",
  bookingDate: string,
  descriptionRaw: string,
  merchant: string,
  amountCentimes: number,
  type: Transaction["type"],
  categoryId: string,
  opts: Partial<Transaction> = {},
): Transaction {
  return {
    id,
    bankCode,
    bookingDate,
    descriptionRaw,
    merchant,
    amountCentimes,
    type,
    categoryId,
    categorySource: opts.categorySource ?? "rule",
    confidence: opts.confidence ?? 0.96,
    isRecurring: opts.isRecurring,
    isFxDotation: opts.isFxDotation,
    fxType: opts.fxType,
    allocations: opts.allocations,
    balanceAfterCentimes: opts.balanceAfterCentimes,
    fingerprint: buildFingerprint(bankCode, bookingDate, amountCentimes, descriptionRaw),
  };
}

export const SEED_TRANSACTIONS: Transaction[] = [
  // ---- OCTOBRE 2026 ----
  mkTx("t-o1", "attijari", "2026-10-01", "VIR SALAIRE ATLAS DIGITAL SA", "Salaire", 1_450_000, "salary", "cat-salary", { balanceAfterCentimes: 1_920_000 }),
  mkTx("t-o2", "attijari", "2026-10-02", "VIREMENT LOYER MAARIF", "Loyer", -380_000, "transfer_out", "cat-housing", { isRecurring: true }),
  mkTx("t-o3", "attijari", "2026-10-05", "TPE MARJANE MARKET CALIFORNIE", "Marjane", -94_500, "card_payment", "cat-groceries"),
  mkTx("t-o4", "cih", "2026-10-06", "NETFLIX.COM AMSTERDAM EUR", "Netflix", -9_900, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-o5", "cih", "2026-10-08", "OPENAI *CHATGPT SUBSCRIPTION", "Service Cloud / IA", -21_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-o6", "attijari", "2026-10-10", "RETRAIT GAB AWB ANFA", "Retrait GAB", -100_000, "cash_withdrawal", "cat-cash", {
    allocations: [
      { id: "al-1", categoryId: "cat-groceries", amountCentimes: 55_000, note: "Marché & Boucherie" },
      { id: "al-2", categoryId: "cat-dining", amountCentimes: 25_000, note: "Cafés" },
      { id: "al-3", categoryId: "cat-transport", amountCentimes: 20_000, note: "Petit taxi" },
    ],
  }),
  mkTx("t-o7", "bcp", "2026-10-12", "STATION AFRIQUIA CORNICHE", "Afriquia", -45_000, "card_payment", "cat-transport"),
  mkTx("t-o8", "attijari", "2026-10-15", "VIREMENT DARET CASA TECH", "Daret", -200_000, "transfer_out", "cat-daret", { isRecurring: true }),
  mkTx("t-o9", "cih", "2026-10-18", "PREL MAROC TELECOM FIBRE", "Maroc Telecom", -49_900, "direct_debit", "cat-utilities", { isRecurring: true }),
  mkTx("t-o10", "attijari", "2026-10-20", "PREL LYDEC CASABLANCA", "Lydec", -36_200, "direct_debit", "cat-utilities", { isRecurring: true }),
  mkTx("t-o11", "attijari", "2026-10-25", "ECHEANCE PRET AUTO WAFA", "Traite Crédit", -215_000, "direct_debit", "cat-housing", { isRecurring: true }),
  mkTx("t-o12", "attijari", "2026-10-29", "COMMISSION TENUE DE COMPTE PACK", "Frais bancaires", -5_500, "fee", "cat-fees"),
  mkTx("t-o13", "bcp", "2026-10-30", "FRAIS RETRAIT GAB CONFRERE", "Frais bancaires", -1_800, "fee", "cat-fees"),

  // ---- NOVEMBRE 2026 ----
  mkTx("t-n1", "attijari", "2026-11-01", "VIR SALAIRE ATLAS DIGITAL SA", "Salaire", 1_450_000, "salary", "cat-salary", { balanceAfterCentimes: 2_010_000 }),
  mkTx("t-n2", "cih", "2026-11-02", "VIR CLIENT DESIGN STUDIO", "Client / Mission", 320_000, "transfer_in", "cat-salary"),
  mkTx("t-n3", "attijari", "2026-11-02", "VIREMENT LOYER MAARIF", "Loyer", -380_000, "transfer_out", "cat-housing", { isRecurring: true }),
  mkTx("t-n4", "attijari", "2026-11-04", "CARREFOUR MARKET GAUTHIER", "Carrefour Market", -118_000, "card_payment", "cat-groceries"),
  mkTx("t-n5", "cih", "2026-11-06", "NETFLIX.COM AMSTERDAM EUR", "Netflix", -11_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-n6", "cih", "2026-11-07", "SPOTIFY AB STOCKHOLM", "Spotify", -4_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-n7", "cih", "2026-11-08", "OPENAI *CHATGPT SUBSCRIPTION", "Service Cloud / IA", -21_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-n8", "attijari", "2026-11-11", "RETRAIT GAB AWB MAARIF", "Retrait GAB", -120_000, "cash_withdrawal", "cat-cash", {
    allocations: [
      { id: "al-4", categoryId: "cat-groceries", amountCentimes: 40_000, note: "Hanout" },
    ],
  }),
  mkTx("t-n9", "bcp", "2026-11-13", "ONCF AL BORAQ CASA-TANGER", "ONCF / Al Boraq", -29_900, "card_payment", "cat-transport"),
  mkTx("t-n10", "cih", "2026-11-14", "GLOVO CASABLANCA", "Glovo", -24_800, "card_payment", "cat-dining"),
  mkTx("t-n11", "attijari", "2026-11-15", "VIREMENT DARET CASA TECH", "Daret", -200_000, "transfer_out", "cat-daret", { isRecurring: true }),
  mkTx("t-n12", "cih", "2026-11-18", "PREL MAROC TELECOM FIBRE", "Maroc Telecom", -49_900, "direct_debit", "cat-utilities", { isRecurring: true }),
  mkTx("t-n13", "attijari", "2026-11-20", "PREL LYDEC CASABLANCA", "Lydec", -39_100, "direct_debit", "cat-utilities", { isRecurring: true }),
  mkTx("t-n14", "cih", "2026-11-22", "ROYAL AIR MAROC MADRID", "Voyage / Billet", -185_000, "fx_payment", "cat-shopping", { isFxDotation: true, fxType: "travel" }),
  mkTx("t-n15", "attijari", "2026-11-25", "ECHEANCE PRET AUTO WAFA", "Traite Crédit", -215_000, "direct_debit", "cat-housing", { isRecurring: true }),
  mkTx("t-n16", "attijari", "2026-11-28", "COMMISSION TENUE DE COMPTE PACK", "Frais bancaires", -5_500, "fee", "cat-fees"),
  mkTx("t-n17", "attijari", "2026-11-29", "COTISATION CARTE GOLD ANNUELLE", "Frais bancaires", -22_000, "fee", "cat-fees"),
  mkTx("t-n18", "bcp", "2026-11-29", "SMS BANKING MENSUEL", "Frais bancaires", -1_500, "fee", "cat-fees"),

  // ---- DÉCEMBRE 2026 ----
  mkTx("t-d1", "attijari", "2026-12-01", "VIR SALAIRE ATLAS DIGITAL SA", "Salaire", 1_450_000, "salary", "cat-salary", { balanceAfterCentimes: 2_120_000 }),
  mkTx("t-d2", "attijari", "2026-12-02", "VIREMENT LOYER MAARIF", "Loyer", -380_000, "transfer_out", "cat-housing", { isRecurring: true }),
  mkTx("t-d3", "attijari", "2026-12-04", "MARJANE HAY HASSANI", "Marjane", -104_200, "card_payment", "cat-groceries"),
  mkTx("t-d4", "cih", "2026-12-05", "NETFLIX.COM AMSTERDAM EUR", "Netflix", -11_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-d5", "cih", "2026-12-06", "SPOTIFY AB STOCKHOLM", "Spotify", -4_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-d6", "cih", "2026-12-08", "OPENAI *CHATGPT SUBSCRIPTION", "Service Cloud / IA", -21_500, "fx_payment", "cat-subs", { isRecurring: true, isFxDotation: true, fxType: "ecommerce" }),
  mkTx("t-d7", "bcp", "2026-12-09", "BIM BOULEVARD ANFA", "BIM", -28_600, "card_payment", "cat-groceries"),
  mkTx("t-d8", "attijari", "2026-12-10", "RETRAIT GAB AWB ZERKTOUNI", "Retrait GAB", -100_000, "cash_withdrawal", "cat-cash"),
  mkTx("t-d9", "cih", "2026-12-11", "TPE PAUL CAFE ANFA", "Café & Brunch", -18_500, "card_payment", "cat-dining"),
  mkTx("t-d10", "bcp", "2026-12-12", "STATION SHELL ROUTE RABAT", "Shell", -42_000, "card_payment", "cat-transport"),
  mkTx("t-d11", "cih", "2026-12-13", "DECATHLON AIN SEBAA", "Decathlon", -54_000, "card_payment", "cat-shopping"),
  mkTx("t-d12", "bcp", "2026-12-14", "RETRAIT GAB CONFRERE MAARIF", "Retrait GAB", -60_000, "cash_withdrawal", "cat-cash"),
  mkTx("t-d13", "attijari", "2026-12-15", "VIREMENT DARET CASA TECH", "Daret", -200_000, "transfer_out", "cat-daret", { isRecurring: true }),
  mkTx("t-d14", "cih", "2026-12-16", "CITY CLUB ANFA MENSUEL", "Salle de Sport", -25_000, "direct_debit", "cat-subs", { isRecurring: true }),
  mkTx("t-d15", "cih", "2026-12-16", "GLOVO CASABLANCA", "Glovo", -16_400, "card_payment", "cat-dining"),
  mkTx("t-d16", "attijari", "2026-12-17", "LIBELLE AMBIGU SARL 9921", "SARL 9921", -19_000, "other", "cat-other", { categorySource: "llm", confidence: 0.44 }),
  mkTx("t-d17", "attijari", "2026-12-18", "COMMISSION TENUE DE COMPTE PACK", "Frais bancaires", -5_500, "fee", "cat-fees"),
  mkTx("t-d18", "cih", "2026-12-18", "AGIOS DEBITEURS DECEMBRE", "Frais bancaires", -4_200, "fee", "cat-fees"),
  mkTx("t-d19", "bcp", "2026-12-18", "FRAIS RETRAIT GAB CONFRERE", "Frais bancaires", -1_800, "fee", "cat-fees"),
  mkTx("t-d20", "bcp", "2026-12-18", "TIMBRE FISCAL", "Frais bancaires", -500, "fee", "cat-fees"),
];
