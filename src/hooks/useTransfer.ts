import { TransferService } from "@/services/transfer.service";
import type { Transfer } from "@/types/transfer/Transfer";
import type { TransferRequest } from "@/types/transfer/TransferRequest";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useTransfer(startDate: string, endDate: string) {
  const queryClient = useQueryClient();

  const { data = [], isLoading } = useQuery<Transfer[]>({
    queryKey: ["get-transfers", startDate, endDate],
    queryFn: () => TransferService.getTransfers(startDate, endDate),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["get-transfers"] }),
      queryClient.invalidateQueries({ queryKey: ["get-accounts"] }),
      queryClient.invalidateQueries({ queryKey: ["get-accountoptions"] }),
      queryClient.invalidateQueries({ queryKey: ["get-savings"] }),
    ]);
  };

  const createTransfer = useMutation({
    mutationFn: (payload: TransferRequest) => TransferService.saveTransfer(payload),
    onSuccess: invalidate,
  });

  const removeTransfer = useMutation({
    mutationFn: (id: string) => TransferService.deleteTransfer(id),
    onSuccess: invalidate,
  });

  return {
    transfers: data,
    isLoading,
    createTransfer: createTransfer.mutateAsync,
    removeTransfer: removeTransfer.mutateAsync,
  };
}
