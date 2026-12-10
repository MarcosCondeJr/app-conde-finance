export type CreditCardRequest = {
  description: string;
  accountId: string;
  closingDay: number;
  dueDay: number;
};

export type CreditCardUpdateRequest = Partial<CreditCardRequest> & {
  active?: boolean;
};
