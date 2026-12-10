import type { Transaction } from "@/types/transaction/Transaction";
import { CategoryType } from "@/types/category/CategoryType";

export function isRevenue(transaction: Pick<Transaction, "category">) {
  return transaction.category.categoryType === CategoryType.REVENUE;
}
