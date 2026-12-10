import type { Transaction } from "../transaction/Transaction";
import type { Invoice } from "./Invoice";

export interface InvoiceDetail {
  invoice: Invoice;
  transactions: Transaction[];
}
