import { api } from "@/lib/api";
import type { Transaction } from "@/types/transaction/Transaction";
import type { RecurringExpense } from "@/types/recurring/RecurringExpense";
import type {
  RecurringExpenseRequest,
  RecurringExpenseUpdateRequest,
} from "@/types/recurring/RecurringExpenseRequest";
import type { RecurringExpenseMonth } from "@/types/recurring/RecurringExpenseMonth";

export const RecurringExpenseService = {
  async getRecurringExpenses(): Promise<RecurringExpense[]> {
    return api.get("/api/recurring-expense").then((res) => res.data);
  },

  async saveRecurringExpense(payload: RecurringExpenseRequest): Promise<RecurringExpense> {
    return api.post("/api/recurring-expense", payload).then((res) => res.data);
  },

  async updateRecurringExpense(
    id: string,
    payload: RecurringExpenseUpdateRequest,
  ): Promise<RecurringExpense> {
    return api.patch(`/api/recurring-expense/${id}`, payload).then((res) => res.data);
  },

  async deleteRecurringExpense(id: string): Promise<{ deactivated: boolean }> {
    const res = await api.delete(`/api/recurring-expense/${id}`);
    return { deactivated: res.status === 200 };
  },

  async generate(month: string): Promise<Transaction[]> {
    return api
      .post("/api/recurring-expense/generate", null, { params: { month } })
      .then((res) => res.data);
  },

  async getMonths(id: string): Promise<RecurringExpenseMonth[]> {
    return api.get(`/api/recurring-expense/${id}/months`).then((res) => res.data);
  },

  async skipMonth(id: string, month: string): Promise<RecurringExpenseMonth> {
    return api
      .post(`/api/recurring-expense/${id}/skip`, null, { params: { month } })
      .then((res) => res.data);
  },

  async reopenMonth(id: string, month: string): Promise<void> {
    await api.delete(`/api/recurring-expense/${id}/months/${month}`);
  },
};
