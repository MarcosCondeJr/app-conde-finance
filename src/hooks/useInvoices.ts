import { CreditCardService } from "@/services/creditCard.service";
import type { Invoice } from "@/types/invoice/Invoice";
import { useQuery } from "@tanstack/react-query";

export function useInvoices(cardId: string | null) {
  const { data = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["get-invoices", cardId],
    queryFn: () => CreditCardService.getInvoices(cardId as string),
    enabled: !!cardId,
  });

  return {
    invoices: data,
    isLoading,
  };
}
