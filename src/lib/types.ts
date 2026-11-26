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
  month: string;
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
  "مصرف الرافدين",
  "مصرف الرشيد",
  "البنك الأهلي العراقي",
  "بنك بغداد",
  "المصرف العراقي للتجارة",
  "كي كارد",
  "زين كاش",
  "آسيا حوالة",
];
