import { MonthlyBalanceService } from "@/services/monthlyBalance.service";
import type { MonthlyBalance } from "@/types/balance/MonthlyBalance";
import { useQuery } from "@tanstack/react-query";

export function useMonthlyBalance(month: string) {
  const { data, isLoading } = useQuery<MonthlyBalance>({
    queryKey: ["get-monthly-balance", month],
    queryFn: () => MonthlyBalanceService.getMonthlyBalance(month),
  });

  return { balance: data, isLoading };
}
