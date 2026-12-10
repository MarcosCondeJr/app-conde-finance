
import type { Account } from "../account/Account";
import type { Category } from "../category/Category";
import type { PaymentMethod } from "./PaymentMethod";

export interface Transaction {
    id: string,
    account: Account | null,
    creditCardId: string | null,
    invoiceId: string | null,
    category: Category
    transactionDate: string,
    description: string,
    paymentMethod: PaymentMethod | string,
    amount: string,
    installmentGroupId: string | null,
    installmentNumber: number | null,
    installmentCount: number | null,
}
