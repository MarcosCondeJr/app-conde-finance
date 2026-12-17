import { api } from "@/lib/api";
import type { Budget } from "@/types/budget/Budget";
import type { BudgetRequest } from "@/types/budget/BudgetRequest";

export const BudgetService = {
  async getBudgets(month: string): Promise<Budget[]> {
    return api.get("/api/budget", { params: { month } }).then((res) => res.data);
  },

  async getHistory(categoryId: string): Promise<Budget[]> {
    return api.get(`/api/budget/category/${categoryId}`).then((res) => res.data);
  },

  async saveBudget(payload: BudgetRequest): Promise<Budget> {
    return api.put("/api/budget", payload).then((res) => res.data);
  },

  async deleteBudget(id: string): Promise<void> {
    await api.delete(`/api/budget/${id}`);
  },
};
