export const TransferType = {
  ACCOUNT_TO_SAVINGS: "ACCOUNT_TO_SAVINGS",
  SAVINGS_TO_ACCOUNT: "SAVINGS_TO_ACCOUNT",
  SAVINGS_TO_SAVINGS: "SAVINGS_TO_SAVINGS",
  ACCOUNT_TO_ACCOUNT: "ACCOUNT_TO_ACCOUNT",
} as const;

export type TransferType = typeof TransferType[keyof typeof TransferType];
