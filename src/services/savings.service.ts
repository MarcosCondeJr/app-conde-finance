import { api } from "@/lib/api";
import type { Savings } from "@/types/savings/Savings";
import type { SavingsRequest, SavingsUpdateRequest } from "@/types/savings/SavingsRequest";

export const SavingsService = {
  async getSavings(accountId: string): Promise<Savings[]> {
    return api.get("/api/savings", { params: { accountId } }).then((res) => res.data);
  },

  async saveSavings(payload: SavingsRequest): Promise<Savings> {
    return api.post("/api/savings", payload).then((res) => res.data);
  },

  async updateSavings(id: string, payload: SavingsUpdateRequest): Promise<Savings> {
    return api.patch(`/api/savings/${id}`, payload).then((res) => res.data);
  },

  async deleteSavings(id: string): Promise<{ inactivated: boolean }> {
    const res = await api.delete(`/api/savings/${id}`);
    return { inactivated: res.status === 200 };
  },
};
