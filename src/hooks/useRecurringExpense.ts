import { RecurringExpenseService } from "@/services/recurringExpense.service";
import type { RecurringExpense } from "@/types/recurring/RecurringExpense";
import type {
  RecurringExpenseRequest,
  RecurringExpenseUpdateRequest,
} from "@/types/recurring/RecurringExpenseRequest";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useRecurringExpense() {
  const queryClient = useQueryClient();

  const { data = [], isLoading } = useQuery<RecurringExpense[]>({
    queryKey: ["get-recurring-expenses"],
    queryFn: () => RecurringExpenseService.getRecurringExpenses(),
  });

  const invalidateRecurring = async () => {
    await queryClient.invalidateQueries({ queryKey: ["get-recurring-expenses"] });
  };

  const invalidateMoney = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["get-transactions"] }),
      queryClient.invalidateQueries({ queryKey: ["get-accounts"] }),
      queryClient.invalidateQueries({ queryKey: ["get-accountoptions"] }),
    ]);
  };

  const createRecurring = useMutation({
    mutationFn: (payload: RecurringExpenseRequest) =>
      RecurringExpenseService.saveRecurringExpense(payload),
    onSuccess: invalidateRecurring,
  });

  const updateRecurring = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RecurringExpenseUpdateRequest }) =>
      RecurringExpenseService.updateRecurringExpense(id, payload),
    onSuccess: invalidateRecurring,
  });

  const removeRecurring = useMutation({
    mutationFn: (id: string) => RecurringExpenseService.deleteRecurringExpense(id),
    onSuccess: invalidateRecurring,
  });

  const generateMonth = useMutation({
    mutationFn: (month: string) => RecurringExpenseService.generate(month),
    onSuccess: async () => {
      await Promise.all([invalidateMoney(), invalidateRecurring(), invalidateMonths()]);
    },
  });

  const invalidateMonths = async () => {
    await queryClient.invalidateQueries({ queryKey: ["get-recurring-months"] });
  };

  const skipMonth = useMutation({
    mutationFn: ({ id, month }: { id: string; month: string }) =>
      RecurringExpenseService.skipMonth(id, month),
    onSuccess: async () => {
      await Promise.all([invalidateRecurring(), invalidateMonths()]);
    },
  });

  const reopenMonth = useMutation({
    mutationFn: ({ id, month }: { id: string; month: string }) =>
      RecurringExpenseService.reopenMonth(id, month),
    onSuccess: async () => {
      await Promise.all([invalidateRecurring(), invalidateMonths()]);
    },
  });

  return {
    recurring: data,
    isLoading,
    createRecurring: createRecurring.mutateAsync,
    updateRecurring: updateRecurring.mutateAsync,
    removeRecurring: removeRecurring.mutateAsync,
    generateMonth: generateMonth.mutateAsync,
    skipMonth: skipMonth.mutateAsync,
    reopenMonth: reopenMonth.mutateAsync,
  };
}
