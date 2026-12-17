import type { PaymentMethod } from "./PaymentMethod";

export type TransactionRequest = {
    accountId?: string;
    creditCardId?: string;
    installments?: number;
    categoryId: string;
    transactionDate: string;
    description: string;
    paymentMethod: PaymentMethod | string;
    amount: string;
}
