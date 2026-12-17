import type { CategoryBalance } from "./CategoryBalance";

export interface MonthlyBalance {
  month: string;
  revenue: string | number;
  expense: string | number;
  result: string | number;
  savedToSavings: string | number;
  withdrawnFromSavings: string | number;
  pendingRecurring: string | number;
  freeToSpend: string | number;
  categories: CategoryBalance[];
}
