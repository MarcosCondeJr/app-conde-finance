import { TransactionService } from "@/services/transaction.service";
import type { TransactionFilters } from "@/types/transaction/TransactionFilters";
import type { TransactionListResponse } from "@/types/transaction/TransactionListResponse";
import type { TransactionRequest } from "@/types/transaction/TransactionRequest";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { currentMonth } from "@/utils/month";
import { useSearchParams } from "react-router-dom";

function monthRange(month: string) {
  if (!month) return { startDate: "", endDate: "" };

  const [year, monthNumber] = month.split("-").map(Number);
  const last = new Date(year, monthNumber, 0).getDate();
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    startDate: `${month}-01`,
    endDate: `${month}-${pad(last)}`,
  };
}

type UseTransactionOptions = {
  defaultToCurrentMonth?: boolean;
};

const initialFilters: TransactionFilters = {
  description: "",
  startDate: "",
  endDate: "",
  categoryId: "",
  paymentMethod: "",
  transactionType: "",
  page: 0,
  size: 10,
  sort: "transactionDate",
  direction: "desc",
};

export function useTransaction({ defaultToCurrentMonth = false }: UseTransactionOptions = {}) {
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();

  const pageParam = Number(searchParams.get("page") || "1");
  const page = Math.max(pageParam - 1, 0);
  const size = Number(searchParams.get("size") || 10);

  const month = searchParams.get("month") || (defaultToCurrentMonth ? currentMonth() : "");
  const description = searchParams.get("description") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const transactionType = searchParams.get("transactionType") || "";
  const paymentMethod = searchParams.get("paymentMethod") || "";

  const { startDate, endDate } = monthRange(month);

  const filters: TransactionFilters = {
    ...initialFilters,
    page,
    size,
    startDate,
    endDate,
    description,
    categoryId,
    transactionType,
    paymentMethod,
  };

  const { data, isLoading } = useQuery<TransactionListResponse>({
    queryKey: ["get-transactions", filters],
    queryFn: async () => {
      return TransactionService.getTransactions(filters);
    },
    placeholderData: keepPreviousData,
  });

  const createTransaction = useMutation({
    mutationFn: async (payload: TransactionRequest) => {
      return await TransactionService.saveTransaction(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["get-transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["get-invoices"] });
      await queryClient.invalidateQueries({ queryKey: ["get-invoice"] });
    },
    onError: (error) => {
      console.error("Erro ao cadastrar transação:", error);
    },
  });

  const updateTransaction = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TransactionRequest>;
    }) => {
      return await TransactionService.editTransaction(id, payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["get-transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["get-invoices"] });
      await queryClient.invalidateQueries({ queryKey: ["get-invoice"] });
    },
    onError: (error) => {
      console.error("Erro ao editar transação:", error);
    },
  });

  const removeTransaction = useMutation({
    mutationFn: async (id: string) => {
      return await TransactionService.deleteTransaction(id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["get-transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["get-invoices"] });
      await queryClient.invalidateQueries({ queryKey: ["get-invoice"] });
    },
    onError: (error) => {
      console.error("Erro ao remover transação:", error);
    },
  });

  function setFilter(name: string, value: string) {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);

      if (value) {
        next.set(name, value);
      } else {
        next.delete(name);
      }

      next.set("page", "1");
      return next;
    });
  }

  function clearFilters() {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);
      next.delete("description");
      next.delete("categoryId");
      next.delete("transactionType");
      next.delete("paymentMethod");
      next.set("page", "1");
      return next;
    });
  }

  return {
    transactions: data?.content ?? [],
    page: pageParam,
    totalPages: data?.page.totalPages ?? 0,
    totalElements: data?.page.totalElements ?? 0,
    isLoading,
    filters,
    month,
    setFilter,
    clearFilters,
    createTransaction: createTransaction.mutateAsync,
    updateTransaction: updateTransaction.mutateAsync,
    removeTransaction: removeTransaction.mutateAsync
  };
}
