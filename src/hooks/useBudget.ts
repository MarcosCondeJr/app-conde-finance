import { BudgetService } from "@/services/budget.service";
import type { Budget } from "@/types/budget/Budget";
import type { BudgetRequest } from "@/types/budget/BudgetRequest";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useBudget(month: string) {
  const queryClient = useQueryClient();

  const { data = [], isLoading } = useQuery<Budget[]>({
    queryKey: ["get-budgets", month],
    queryFn: () => BudgetService.getBudgets(month),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["get-budgets"] }),
      queryClient.invalidateQueries({ queryKey: ["get-budget-history"] }),
      queryClient.invalidateQueries({ queryKey: ["get-monthly-balance"] }),
    ]);
  };

  const saveBudget = useMutation({
    mutationFn: (payload: BudgetRequest) => BudgetService.saveBudget(payload),
    onSuccess: invalidate,
  });

  const removeBudget = useMutation({
    mutationFn: (id: string) => BudgetService.deleteBudget(id),
    onSuccess: invalidate,
  });

  return {
    budgets: data,
    isLoading,
    saveBudget: saveBudget.mutateAsync,
    removeBudget: removeBudget.mutateAsync,
  };
}

export function useBudgetHistory(categoryId: string | null) {
  const queryClient = useQueryClient();

  const { data = [], isLoading } = useQuery<Budget[]>({
    queryKey: ["get-budget-history", categoryId],
    queryFn: () => BudgetService.getHistory(categoryId as string),
    enabled: !!categoryId,
  });

  const removeBudget = useMutation({
    mutationFn: (id: string) => BudgetService.deleteBudget(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get-budget-history"] }),
        queryClient.invalidateQueries({ queryKey: ["get-budgets"] }),
        queryClient.invalidateQueries({ queryKey: ["get-monthly-balance"] }),
      ]);
    },
  });

  return {
    history: data,
    isLoading,
    removeBudget: removeBudget.mutateAsync,
  };
}
