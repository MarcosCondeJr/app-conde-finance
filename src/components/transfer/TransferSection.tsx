import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { useAccountOptions } from "@/hooks/useAccountOptions";
import { useSavings } from "@/hooks/useSavings";
import { useTransfer } from "@/hooks/useTransfer";
import type { ApiError } from "@/types/api/ApiError";
import type { Transfer } from "@/types/transfer/Transfer";
import type { TransferRequest } from "@/types/transfer/TransferRequest";
import { applyErrors } from "@/utils/applyErrors";
import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TransferForm } from "./TransferForm";
import { TransferList } from "./TransferList";

function monthRange() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const pad = (n: number) => String(n).padStart(2, "0");
  const last = new Date(year, month + 1, 0).getDate();

  return {
    startDate: `${year}-${pad(month + 1)}-01`,
    endDate: `${year}-${pad(month + 1)}-${pad(last)}`,
  };
}

type TransferSectionProps = {
  accountId: string;
  accountActive: boolean;
};

export function TransferSection({ accountId, accountActive }: TransferSectionProps) {
  const { startDate, endDate } = monthRange();
  const { transfers: allTransfers, isLoading, createTransfer, removeTransfer } = useTransfer(
    startDate,
    endDate,
  );
  const { accountsOptions } = useAccountOptions();
  const { savings } = useSavings(accountId);
  const transfers = allTransfers.filter(
    (transfer) =>
      String(transfer.fromAccountId) === accountId || String(transfer.toAccountId) === accountId,
  );

  const [openForm, setOpenForm] = useState(false);
  const [transferToDelete, setTransferToDelete] = useState<Transfer | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleSave(payload: TransferRequest) {
    await createTransfer(payload);
  }

  async function confirmDelete() {
    if (!transferToDelete) return;

    try {
      setIsDeleting(true);
      await removeTransfer(transferToDelete.id);
      toast.success("Transferência excluída e saldos revertidos.");
      setOpenDelete(false);
      setTransferToDelete(null);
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
          <h2 className="font-display text-2xl font-semibold tracking-tight">Transferências</h2>
          <p className="text-muted-foreground">Dinheiro entre contas e caixinhas neste mês</p>
        </div>
        <Button variant="outline" onClick={() => setOpenForm(true)} disabled={!accountActive}>
          <ArrowLeftRight className="mr-2 h-4 w-4" />
          Transferir
        </Button>
      </div>

      <TransferList
        data={transfers}
        isLoading={isLoading}
        accountId={accountId}
        accounts={accountsOptions}
        savings={savings}
        onCreate={() => {
          if (accountActive) setOpenForm(true);
        }}
        onDelete={(transfer) => {
          setTransferToDelete(transfer);
          setOpenDelete(true);
        }}
      />

      <TransferForm
        open={openForm}
        onOpenChange={setOpenForm}
        accountId={accountId}
        savings={savings}
        accountsOptions={accountsOptions}
        onSave={handleSave}
      />

      <DeleteConfirmDialog
        open={openDelete}
        onOpenChange={(open) => {
          setOpenDelete(open);
          if (!open) setTransferToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Excluir transferência"
        description="O efeito nos saldos será revertido. Transferências não podem ser editadas."
        isLoading={isDeleting}
      />
    </section>
  );
}
