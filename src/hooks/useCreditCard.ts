import { CreditCardService } from "@/services/creditCard.service";
import type { CreditCard } from "@/types/creditCard/CreditCard";
import type {
  CreditCardRequest,
  CreditCardUpdateRequest,
} from "@/types/creditCard/CreditCardRequest";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCreditCard() {
  const queryClient = useQueryClient();

  const { data = [], isLoading } = useQuery<CreditCard[]>({
    queryKey: ["get-credit-cards"],
    queryFn: () => CreditCardService.getCreditCards(),
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["get-credit-cards"] });
  };

  const createCard = useMutation({
    mutationFn: (payload: CreditCardRequest) =>
      CreditCardService.saveCreditCard(payload),
    onSuccess: invalidate,
  });

  const updateCard = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CreditCardUpdateRequest;
    }) => CreditCardService.updateCreditCard(id, payload),
    onSuccess: invalidate,
  });

  const removeCard = useMutation({
    mutationFn: (id: string) => CreditCardService.deleteCreditCard(id),
    onSuccess: invalidate,
  });

  return {
    cards: data,
    isLoading,
    createCard: createCard.mutateAsync,
    updateCard: updateCard.mutateAsync,
    removeCard: removeCard.mutateAsync,
  };
}
