export interface RecurringExpenseMonth {
  recurringExpenseId: string;
  month: string;
  status: "GENERATED" | "REMOVED" | "SKIPPED" | string;
  transactionId: string | null;
}
