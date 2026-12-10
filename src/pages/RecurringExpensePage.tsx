import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { RecurringExpenseForm } from "@/components/recurring/RecurringExpenseForm";
import { RecurringExpenseList } from "@/components/recurring/RecurringExpenseList";
import { RecurringHistoryDialog } from "@/components/recurring/RecurringHistoryDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAccountOptions } from "@/hooks/useAccountOptions";
import { useCategoryOptions } from "@/hooks/useCategoryOptions";
import { useRecurringExpense } from "@/hooks/useRecurringExpense";
import type { ApiError } from "@/types/api/ApiError";
import type { RecurringExpense } from "@/types/recurring/RecurringExpense";
import type {
  RecurringExpenseRequest,
  RecurringExpenseUpdateRequest,
} from "@/types/recurring/RecurringExpenseRequest";
import { applyErrors } from "@/utils/applyErrors";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function RecurringExpensePage() {
  const {
    recurring,
    isLoading,
    createRecurring,
    updateRecurring,
    removeRecurring,
    generateMonth,
  } = useRecurringExpense();
  const { accountsOptions } = useAccountOptions();
  const { categoriesOptions } = useCategoryOptions();

  const [generateFor, setGenerateFor] = useState(currentMonth());
  const [isGenerating, setIsGenerating] = useState(false);

  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState<RecurringExpense | undefined>(undefined);

  const [historyOf, setHistoryOf] = useState<RecurringExpense | null>(null);
  const [openHistory, setOpenHistory] = useState(false);

  const [toDelete, setToDelete] = useState<RecurringExpense | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isFutureMonth = generateFor > currentMonth();

  async function handleGenerate() {
    if (!generateFor || isFutureMonth) return;

    try {
      setIsGenerating(true);
      const created = await generateMonth(generateFor);
      toast.success(
        created.length === 0
          ? "Nada novo para gerar neste mês."
          : `${created.length} lançamento(s) gerado(s) para este mês.`,
      );
    } catch (error) {
      applyErrors(error as ApiError);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSave(payload: RecurringExpenseRequest) {
    await createRecurring(payload);
  }

  async function handleEdit(id: string, payload: RecurringExpenseUpdateRequest) {
    await updateRecurring({ id, payload });
  }

  async function handleToggle(item: RecurringExpense) {
    try {
      await updateRecurring({ id: String(item.id), payload: { active: !item.active } });
      toast.success(item.active ? "Recorrência desativada." : "Recorrência ativada.");
    } catch (error) {
      applyErrors(error as ApiError);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;

    try {
      setIsDeleting(true);
      const { deactivated } = await removeRecurring(String(toDelete.id));
      toast.success(
        deactivated
          ? "Recorrência desativada, pois já gerou lançamentos."
          : "Recorrência excluída com sucesso!",
      );
      setOpenDelete(false);
      setToDelete(null);
    } catch (error) {
      applyErrors(error as ApiError);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Recorrentes</h1>
          <p className="text-muted-foreground">Despesas que se repetem todo mês</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="generateFor" className="mb-1 block text-xs text-muted-foreground">
              Mês
            </label>
            <Input
              id="generateFor"
              type="month"
              value={generateFor}
              max={currentMonth()}
              onChange={(e) => setGenerateFor(e.target.value)}
              className="w-44"
            />
          </div>
          <Button
            variant="outline"
            onClick={handleGenerate}
            disabled={isGenerating || isFutureMonth || !generateFor}
            title={isFutureMonth ? "Não é possível gerar meses futuros" : undefined}
          >
            Gerar mês
          </Button>
          <Button
            onClick={() => {
              setSelected(undefined);
              setOpenForm(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova recorrência
          </Button>
        </div>
      </div>

      {isFutureMonth && (
        <p className="text-sm text-muted-foreground">
          Meses futuros não podem ser gerados, porque o lançamento debitaria o saldo antes da hora.
        </p>
      )}

      <RecurringExpenseList
        data={recurring}
        isLoading={isLoading}
        accounts={accountsOptions}
        onCreate={() => {
          setSelected(undefined);
          setOpenForm(true);
        }}
        onEdit={(item) => {
          setSelected(item);
          setOpenForm(true);
        }}
        onHistory={(item) => {
          setHistoryOf(item);
          setOpenHistory(true);
        }}
        onToggle={handleToggle}
        onDelete={(item) => {
          setToDelete(item);
          setOpenDelete(true);
        }}
      />

      <RecurringExpenseForm
        open={openForm}
        onOpenChange={setOpenForm}
        recurring={selected}
        accountsOptions={accountsOptions}
        categoriesOptions={categoriesOptions}
        onSave={handleSave}
        onEdit={handleEdit}
      />

      <RecurringHistoryDialog
        open={openHistory}
        onOpenChange={setOpenHistory}
        recurring={historyOf}
      />

      <DeleteConfirmDialog
        open={openDelete}
        onOpenChange={(open) => {
          setOpenDelete(open);
          if (!open) setToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Excluir recorrência"
        description="Se a recorrência já gerou lançamentos, ela será desativada em vez de excluída."
        itemName={toDelete?.description}
        isLoading={isDeleting}
      />
    </div>
  );
}
