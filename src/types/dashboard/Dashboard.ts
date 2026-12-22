export interface DashboardTotals {
  revenue: number;
  expense: number;
  transactionCount: number;
}

export interface DashboardMonthlySeriesItem {
  month: string;
  revenue: number;
  expense: number;
}

export interface DashboardAccount {
  id: number;
  description: string | null;
  bankName: string;
  balance: number;
  savingsBalance: number;
  active: boolean;
}

export interface DashboardTopExpenseCategory {
  categoryId: number;
  name: string;
  total: number;
  percent: number;
}

export interface Dashboard {
  month: string;
  totals: DashboardTotals;
  monthlySeries: DashboardMonthlySeriesItem[];
  accounts: DashboardAccount[];
  topExpenseCategories: DashboardTopExpenseCategory[];
}

export type BalanceScope = "all" | "accounts" | "savings";
