import type { Account } from "../account/Account";

export interface CreditCard {
  id: string;
  description: string;
  account: Account;
  closingDay: number;
  dueDay: number;
  active: boolean;
}
