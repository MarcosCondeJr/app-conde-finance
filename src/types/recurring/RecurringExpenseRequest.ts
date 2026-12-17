export type RecurringExpenseRequest = {
  description: string;
  amount: string;
  categoryId: string;
  accountId: string;
  dueDay: number;
  startMonth: string;
  endMonth?: string;
};

export type RecurringExpenseUpdateRequest = Partial<
  Omit<RecurringExpenseRequest, "accountId" | "startMonth">
> & {
  active?: boolean;
};
