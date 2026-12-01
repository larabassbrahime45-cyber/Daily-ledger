export type Role = "owner" | "worker";

export type PaymentKind = "cash" | "bank";

export interface IncomeEntry {
  id: string;
  date: string;
  amount: number;
  kind: PaymentKind;
  bankName: string;
  note: string;
  createdAt: string;
}

export interface DailyExpense {
  id: string;
  date: string;
  amount: number;
  description: string;
  location: string;
  createdAt: string;
}

export interface MonthlyExpense {
  id: string;
  /** YYYY-MM, derived from `date` when the exact day is known. */
  month: string;
  /** Exact day, YYYY-MM-DD. Older rows may only have `month`. */
  date?: string;
  amount: number;
  description: string;
  location: string;
  createdAt: string;
}

export interface AliExpense {
  id: string;
  date: string;
  amount: number;
  description: string;
  location: string;
  createdAt: string;
}

export interface LedgerData {
  incomes: IncomeEntry[];
  dailyExpenses: DailyExpense[];
  monthlyExpenses: MonthlyExpense[];
  aliExpenses: AliExpense[];
}

export const EMPTY_LEDGER: LedgerData = {
  incomes: [],
  dailyExpenses: [],
  monthlyExpenses: [],
  aliExpenses: [],
};

export const COMMON_BANKS = [
  "Bankily",
  "Masrifi",
  "BCI",
  "Click",
  "Sedad",
  "Bim",
];

