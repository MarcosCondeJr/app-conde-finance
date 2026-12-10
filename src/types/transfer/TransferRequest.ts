import type { TransferType } from "./TransferType";

export type TransferRequest = {
  transferType: TransferType | string;
  fromAccountId?: string;
  toAccountId?: string;
  fromSavingsId?: string;
  toSavingsId?: string;
  transferDate: string;
  amount: string;
  reason?: string;
};
