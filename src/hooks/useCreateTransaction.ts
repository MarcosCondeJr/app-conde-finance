import { TransactionService } from "@/services/transaction.service";
import type { TransactionRequest } from "@/types/transaction/TransactionRequest";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationFn: (payload: TransactionRequest) =>
      TransactionService.saveTransaction(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["get-transactions"] });
    },
  });

  return mutateAsync;
}
