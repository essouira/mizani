export type MizaniLang = "fr" | "da" | "ar";
export type MizaniTheme = "dark" | "light";
export type BankCode = "all" | "attijari" | "cih" | "bcp" | "boa" | "sg" | "cam";

export type TransactionType =
  | "salary"
  | "card_payment"
  | "cash_withdrawal"
  | "transfer_in"
  | "transfer_out"
  | "direct_debit"
  | "fee"
  | "fx_payment"
  | "other";

export type CategorySource = "rule" | "vector" | "llm" | "user";

export interface BankAccount {
  id: string;
  code: Exclude<BankCode, "all">;
  name: string;
  shortName: string;
  maskedRib: string;
  accent: string;
  balanceCentimes: number;
  lastStatementDate: string;
  status: "reconciled" | "needs_review";
  diffCentimes: number;
}

export interface Category {
  id: string;
  slug: string;
  nameFr: string;
  nameDa: string;
  nameAr: string;
  kind: "expense" | "income" | "transfer";
  color: string;
  monthlyBudgetCentimes?: number;
}

export interface CashAllocation {
  id: string;
  categoryId: string;
  amountCentimes: number; // positive integer
  note?: string;
}

export interface Transaction {
  id: string;
  bankCode: Exclude<BankCode, "all">;
  bookingDate: string; // YYYY-MM-DD
  descriptionRaw: string;
  merchant: string;
  amountCentimes: number; // signed: debit < 0, credit > 0
  type: TransactionType;
  categoryId: string;
  categorySource: CategorySource;
  confidence: number; // 0..1
  balanceAfterCentimes?: number;
  isRecurring?: boolean;
  isFxDotation?: boolean;
  fxType?: "ecommerce" | "travel";
  allocations?: CashAllocation[];
  fingerprint: string;
}

export interface FixedCharge {
  id: string;
  label: string;
  amountCentimes: number; // positive
  dueDay: number; // 1..31
  categoryId: string;
  bankCode: Exclude<BankCode, "all">;
  isPaidThisMonth: boolean;
}

export interface DaretGroup {
  id: string;
  name: string;
  monthlyAmountCentimes: number; // positive
  membersCount: number;
  myTurnMonthIndex: number; // 1..membersCount
  paidMonths: number; // count already paid
  startMonth: string; // YYYY-MM
  payoutMonthLabel: string;
  status: "active" | "completed";
}

export interface MonthlyPoint {
  month: string; // YYYY-MM
  moneyIn: number; // positive centimes
  moneyOut: number; // positive centimes (magnitude)
  net: number; // signed centimes
  fees: number; // positive centimes
  closingBalance: number; // signed centimes
  transactionCount: number;
}

export interface FeeSummaryItem {
  key: string;
  label: string;
  totalCentimes: number;
  count: number;
  annualizedCentimes: number;
}

export interface RecurringItem {
  merchant: string;
  categoryId: string;
  averageCentimes: number;
  monthsDetected: number;
  lastDate: string;
  nextEstimatedDate: string;
  bankCode: Exclude<BankCode, "all">;
  priceIncreased?: boolean;
}

export interface StatementImportResult {
  id: string;
  fileName: string;
  bankCode: Exclude<BankCode, "all">;
  periodLabel: string;
  sha256Short: string;
  ephemeralDeleted: boolean;
  openingBalanceCentimes: number;
  closingBalanceCentimes: number;
  diffCentimes: number;
  reconciled: boolean;
  extractedCount: number;
  newTransactions: Transaction[];
  importedAt: string;
}
