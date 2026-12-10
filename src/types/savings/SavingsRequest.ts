export type SavingsRequest = {
  accountId: string;
  name: string;
};

export type SavingsUpdateRequest = {
  name?: string;
  active?: boolean;
};
