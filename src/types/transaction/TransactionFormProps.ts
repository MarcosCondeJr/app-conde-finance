import type { Transaction } from "./Transaction";
import type { TransactionRequest } from "./TransactionRequest";
import type { Account } from "../account/Account";
import type { Category } from "../category/Category";
import type { CreditCard } from "../creditCard/CreditCard";

export interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: Transaction
  onSave: (payload: TransactionRequest) => Promise<void>;
  onEdit: (id: string, payload: Partial<TransactionRequest>) => Promise<void>;
  accountsOptions?: Account[];
  categoriesOptions?: Category[];
  creditCardsOptions?: CreditCard[];
}
