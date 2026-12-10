import { api } from "@/lib/api";
import type { CreditCard } from "@/types/creditCard/CreditCard";
import type {
  CreditCardRequest,
  CreditCardUpdateRequest,
} from "@/types/creditCard/CreditCardRequest";
import type { Invoice } from "@/types/invoice/Invoice";

export const CreditCardService = {
  async getCreditCards(): Promise<CreditCard[]> {
    return api.get("/api/credit-card").then((res) => res.data);
  },

  async saveCreditCard(payload: CreditCardRequest): Promise<CreditCard> {
    return api.post("/api/credit-card", payload).then((res) => res.data);
  },

  async updateCreditCard(
    id: string,
    payload: CreditCardUpdateRequest,
  ): Promise<CreditCard> {
    return api.patch(`/api/credit-card/${id}`, payload).then((res) => res.data);
  },

  async deleteCreditCard(id: string): Promise<{ inactivated: boolean }> {
    const res = await api.delete(`/api/credit-card/${id}`);
    return { inactivated: res.status === 200 };
  },

  async getInvoices(cardId: string): Promise<Invoice[]> {
    return api.get(`/api/credit-card/${cardId}/invoices`).then((res) => res.data);
  },
};
