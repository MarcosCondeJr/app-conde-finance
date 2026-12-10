import { InvoiceService } from "@/services/invoice.service";
import type { InvoiceDetail } from "@/types/invoice/InvoiceDetail";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useInvoice(invoiceId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery<InvoiceDetail>({
    queryKey: ["get-invoice", invoiceId],
    queryFn: () => InvoiceService.getInvoice(invoiceId as string),
    enabled: !!invoiceId,
  });

  const payInvoice = useMutation({
    mutationFn: ({ id, accountId }: { id: string; accountId: string }) =>
      InvoiceService.payInvoice(id, { accountId }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get-invoice"] }),
        queryClient.invalidateQueries({ queryKey: ["get-invoices"] }),
        queryClient.invalidateQueries({ queryKey: ["get-accounts"] }),
        queryClient.invalidateQueries({ queryKey: ["get-accountoptions"] }),
      ]);
    },
  });

  return {
    detail: query.data,
    isLoading: query.isLoading,
    payInvoice: payInvoice.mutateAsync,
    isPaying: payInvoice.isPending,
  };
}
