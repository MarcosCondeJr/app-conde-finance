import type { BalanceScope, DashboardAccount } from "@/types/dashboard/Dashboard";

export function balanceForScope(account: DashboardAccount, scope: BalanceScope) {
  if (scope === "accounts") return account.balance;
  if (scope === "savings") return account.savingsBalance;
  return account.balance + account.savingsBalance;
}
