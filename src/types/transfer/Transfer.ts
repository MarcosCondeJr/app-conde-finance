import type { TransferType } from "./TransferType";

export interface Transfer {
  id: string;
  transferType: TransferType | string;
  fromAccountId: string | null;
  toAccountId: string | null;
  fromSavingsId: string | null;
  toSavingsId: string | null;
  transferDate: string;
  amount: string | number;
  reason: string | null;
}
