import { api } from "@/lib/api";
import type { MonthlyBalance } from "@/types/balance/MonthlyBalance";

export const MonthlyBalanceService = {
  async getMonthlyBalance(month: string): Promise<MonthlyBalance> {
    return api.get("/api/monthly-balance", { params: { month } }).then((res) => res.data);
  },
};
