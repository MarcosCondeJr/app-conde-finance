import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { Pagination } from "@/components/common/Pagination";
import { TransactionFiltersForm } from "@/components/transaction/TransactionFiltersForm";
import { TransactionForm } from "@/components/transaction/TransactionForm";
import { TransactionList } from "@/components/transaction/TransactionList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAccountOptions } from "@/hooks/useAccountOptions";
import { useCategoryOptions } from "@/hooks/useCategoryOptions";
import { useCreditCard } from "@/hooks/useCreditCard";
import { useTransaction } from "@/hooks/useTransaction";
import type { ApiError } from "@/types/api/ApiError";
import type { Transaction } from "@/types/transaction/Transaction";
import type { TransactionRequest } from "@/types/transaction/TransactionRequest";
import { applyErrors } from "@/utils/applyErrors";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function TransactionPage() {
  const [openForm, setOpenForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<
    Transaction | undefined
  >(undefined);

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [transactionToDelete, setTransactionToDelete] =
    useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    transactions,
    page,
    totalPages,
    totalElements,
    isLoading,
    filters,
    month,
    setFilter,
    clearFilters,
    createTransaction,
    updateTransaction,
    removeTransaction,
  } = useTransaction({ defaultToCurrentMonth: true });

  const { accountsOptions } = useAccountOptions();
  const { categoriesOptions } = useCategoryOptions();
  const { cards } = useCreditCard();

  function creditCardName(creditCardId: string) {
    return cards.find((card) => String(card.id) === String(creditCardId))?.description;
  }

  async function handleSubmit(payload: TransactionRequest) {
    await createTransaction(payload);
  }

  async function handleEdit(id: string, payload: Partial<TransactionRequest>) {
    await updateTransaction({ id, payload });
  }

  function handleOpenCreate() {
    setSelectedTransaction(undefined);
    setOpenForm(true);
  }

  function handleOpenEdit(transaction: Transaction) {
    setSelectedTransaction(transaction);
    setOpenForm(true);
  }

  function handleDelete(transaction: Transaction) {
    setTransactionToDelete(transaction);
    setOpenDeleteDialog(true);
  }

  async function confirmDelete() {
    if (!transactionToDelete) return;

    try {
      setIsDeleting(true);
      await removeTransaction(transactionToDelete.id);
      toast.success("Transacao excluida com sucesso!");
      setOpenDeleteDialog(false);
      setTransactionToDelete(null);
    } catch (error) {
      applyErrors(error as ApiError);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Transações</h1>
          <p className="text-muted-foreground">Gerencie suas transações</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="month"
            aria-label="Mês das transações"
            className="min-w-0 flex-1 sm:w-44 sm:flex-none"
            value={month}
            onChange={(event) => {
              if (event.target.value) setFilter("month", event.target.value);
            }}
          />
          <Button onClick={handleOpenCreate} className="shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Transação
          </Button>
        </div>
      </div>

      <TransactionFiltersForm
        description={filters.description}
        categoryId={filters.categoryId}
        transactionType={filters.transactionType}
        paymentMethod={filters.paymentMethod}
        categories={categoriesOptions}
        onChange={setFilter}
        onClear={clearFilters}
      />

      <TransactionForm
        open={openForm}
        onOpenChange={setOpenForm}
        transaction={selectedTransaction}
        onSave={handleSubmit}
        onEdit={handleEdit}
        accountsOptions={accountsOptions}
        categoriesOptions={categoriesOptions}
        creditCardsOptions={cards.filter((card) => card.active)}
      />

      <TransactionList
        onCreate={handleOpenCreate}
        data={transactions}
        isLoading={isLoading}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        creditCardName={creditCardName}
      />

      {transactions && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
        />
      )}

      <DeleteConfirmDialog
        open={openDeleteDialog}
        onOpenChange={(openDelete) => {
          setOpenDeleteDialog(openDelete);

          if (!openDelete) {
            setTransactionToDelete(null);
          }
        }}
        onConfirm={confirmDelete}
        title="Excluir transacao"
        itemName={transactionToDelete?.description || "a transacao"}
        isLoading={isDeleting}
      />
    </div>
  );
}
