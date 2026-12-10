export interface RecurringExpense {
  id: string;
  description: string;
  amount: string | number;
  categoryId: string;
  accountId: string;
  dueDay: number;
  startMonth: string;
  endMonth: string | null;
  active: boolean;
}
