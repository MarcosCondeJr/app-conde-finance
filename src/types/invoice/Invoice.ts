import type { InvoiceStatus } from "./InvoiceStatus";

export interface Invoice {
  id: string;
  creditCardId: string;
  referenceMonth: string;
  closingDate: string;
  dueDate: string;
  total: string | number;
  status: InvoiceStatus | string;
  paidAt: string | null;
}
