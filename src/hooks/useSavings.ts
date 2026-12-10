import { SavingsService } from "@/services/savings.service";
import type { Savings } from "@/types/savings/Savings";
import type { SavingsRequest, SavingsUpdateRequest } from "@/types/savings/SavingsRequest";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useSavings(accountId: string) {
  const queryClient = useQueryClient();

  const { data = [], isLoading } = useQuery<Savings[]>({
    queryKey: ["get-savings", accountId],
    queryFn: () => SavingsService.getSavings(accountId),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["get-savings"] }),
      queryClient.invalidateQueries({ queryKey: ["get-accounts"] }),
      queryClient.invalidateQueries({ queryKey: ["get-accountoptions"] }),
      queryClient.invalidateQueries({ queryKey: ["get-transfers"] }),
    ]);
  };

  const createSavings = useMutation({
    mutationFn: (payload: SavingsRequest) => SavingsService.saveSavings(payload),
    onSuccess: invalidate,
  });

  const updateSavings = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SavingsUpdateRequest }) =>
      SavingsService.updateSavings(id, payload),
    onSuccess: invalidate,
  });

  const removeSavings = useMutation({
    mutationFn: (id: string) => SavingsService.deleteSavings(id),
    onSuccess: invalidate,
  });

  return {
    savings: data,
    isLoading,
    createSavings: createSavings.mutateAsync,
    updateSavings: updateSavings.mutateAsync,
    removeSavings: removeSavings.mutateAsync,
  };
}
