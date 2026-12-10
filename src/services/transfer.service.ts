import { api } from "@/lib/api";
import type { Transfer } from "@/types/transfer/Transfer";
import type { TransferRequest } from "@/types/transfer/TransferRequest";

export const TransferService = {
  async getTransfers(startDate: string, endDate: string): Promise<Transfer[]> {
    return api
      .get("/api/transfer", { params: { startDate, endDate } })
      .then((res) => res.data);
  },

  async saveTransfer(payload: TransferRequest): Promise<Transfer> {
    return api.post("/api/transfer", payload).then((res) => res.data);
  },

  async deleteTransfer(id: string): Promise<void> {
    await api.delete(`/api/transfer/${id}`);
  },
};
