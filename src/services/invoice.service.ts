import { api } from "@/lib/api";
import type { Invoice } from "@/types/invoice/Invoice";
import type { InvoiceDetail } from "@/types/invoice/InvoiceDetail";
import type { InvoicePayRequest } from "@/types/invoice/InvoicePayRequest";

export const InvoiceService = {
  async getInvoice(id: string): Promise<InvoiceDetail> {
    return api.get(`/api/invoice/${id}`).then((res) => res.data);
  },

  async payInvoice(id: string, payload: InvoicePayRequest): Promise<Invoice> {
    return api.post(`/api/invoice/${id}/pay`, payload).then((res) => res.data);
  },
};
