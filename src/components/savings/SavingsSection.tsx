import { ActiveBadge } from "@/components/common/ActiveBadge";
import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ItemMenu } from "@/components/common/ItemMenu";
import { Button } from "@/components/ui/button";
import { useSavings } from "@/hooks/useSavings";
import { cn } from "@/lib/utils";
import type { ApiError } from "@/types/api/ApiError";
import type { Savings } from "@/types/savings/Savings";
import { applyErrors } from "@/utils/applyErrors";
import { formatCurrency } from "@/utils/masks";
import { PiggyBank, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SavingsForm } from "./SavingsForm";

type SavingsSectionProps = {
  accountId: string;
  accountActive: boolean;
};

export function SavingsSection({ accountId, accountActive }: SavingsSectionProps) {
  const { savings, isLoading, createSavings, updateSavings, removeSavings } = useSavings(accountId);

  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState<Savings | undefined>(undefined);

  const [savingsToDelete, setSavingsToDelete] = useState<Savings | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function handleOpenCreate() {
    if (!accountActive) return;
    setSelected(undefined);
    setOpenForm(true);
  }

  function handleOpenRename(item: Savings) {
    setSelected(item);
    setOpenForm(true);
  }

  async function handleToggle(item: Savings) {
    try {
      await updateSavings({ id: item.id, payload: { active: !item.active } });
      toast.success(item.active ? "Caixinha inativada." : "Caixinha reativada.");
    } catch (error) {
      applyErrors(error as ApiError);
    }
  }

  async function confirmDelete() {
    if (!savingsToDelete) return;

    try {
      setIsDeleting(true);
      const { inactivated } = await removeSavings(savingsToDelete.id);
      toast.success(
        inactivated
          ? "Caixinha inativada, pois ela tem transferências ou saldo."
          : "Caixinha excluída com sucesso!",
      );
      setOpenDelete(false);
      setSavingsToDelete(null);
    } catch (error) {
      applyErrors(error as ApiError);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">Caixinhas</h2>
          <p className="text-muted-foreground">
            {accountActive
              ? "Separe o dinheiro desta conta em caixinhas com nome"
              : "Conta inativa: não é possível criar caixinhas"}
          </p>
        </div>
        <Button variant="outline" onClick={handleOpenCreate} disabled={!accountActive}>
          <Plus className="mr-2 h-4 w-4" />
          Nova caixinha
        </Button>
      </div>

      {isLoading ? (
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      ) : savings.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Nenhuma caixinha por aqui"
          description="Crie uma caixinha para guardar parte do saldo desta conta."
          actionLabel="Nova caixinha"
          onAction={handleOpenCreate}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {savings.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm",
                !item.active && "opacity-70",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <PiggyBank className="h-4 w-4" />
                  </div>
                  <p className="truncate font-medium">{item.name}</p>
                </div>

                <ItemMenu
                  onEdit={() => handleOpenRename(item)}
                  onDelete={() => {
                    setSavingsToDelete(item);
                    setOpenDelete(true);
                  }}
                  toggle={{ active: item.active, onToggle: () => handleToggle(item) }}
                />
              </div>

              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Saldo</p>
                  <p className="font-display text-2xl font-semibold tracking-tight tabular-nums">
                    {formatCurrency(Number(item.balance))}
                  </p>
                </div>
                <ActiveBadge active={item.active} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <SavingsForm
        open={openForm}
        onOpenChange={setOpenForm}
        savings={selected}
        onCreate={(name) => createSavings({ accountId, name })}
        onRename={(id, payload) => updateSavings({ id, payload })}
      />

      <DeleteConfirmDialog
        open={openDelete}
        onOpenChange={(open) => {
          setOpenDelete(open);
          if (!open) setSavingsToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Excluir caixinha"
        description="Se a caixinha tiver transferências ou saldo, ela será inativada em vez de excluída."
        itemName={savingsToDelete?.name}
        isLoading={isDeleting}
      />
    </section>
  );
}
