import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { useAccountOptions } from "@/hooks/useAccountOptions";
import { useCreditCard } from "@/hooks/useCreditCard";
import type { ApiError } from "@/types/api/ApiError";
import type { CreditCard } from "@/types/creditCard/CreditCard";
import type { CreditCardRequest, CreditCardUpdateRequest } from "@/types/creditCard/CreditCardRequest";
import type { Invoice } from "@/types/invoice/Invoice";
import { applyErrors } from "@/utils/applyErrors";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CreditCardForm } from "./CreditCardForm";
import { CreditCardList } from "./CreditCardList";
import { InvoiceDetailDialog } from "./InvoiceDetailDialog";
import { InvoiceListDialog } from "./InvoiceListDialog";

type CreditCardSectionProps = {
  accountId: string;
  accountActive: boolean;
};

export function CreditCardSection({ accountId, accountActive }: CreditCardSectionProps) {
  const { cards: allCards, isLoading, createCard, updateCard, removeCard } = useCreditCard();
  const { accountsOptions } = useAccountOptions();
  const cards = allCards.filter((card) => String(card.account.id) === accountId);

  const [openForm, setOpenForm] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CreditCard | undefined>(undefined);

  const [cardToDelete, setCardToDelete] = useState<CreditCard | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [invoicesCard, setInvoicesCard] = useState<CreditCard | null>(null);
  const [openInvoices, setOpenInvoices] = useState(false);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [openInvoiceDetail, setOpenInvoiceDetail] = useState(false);

  function handleOpenCreate() {
    if (!accountActive) return;
    setSelectedCard(undefined);
    setOpenForm(true);
  }

  function handleOpenEdit(card: CreditCard) {
    setSelectedCard(card);
    setOpenForm(true);
  }

  function handleViewInvoices(card: CreditCard) {
    setInvoicesCard(card);
    setOpenInvoices(true);
  }

  function handleSelectInvoice(invoice: Invoice) {
    setInvoiceId(String(invoice.id));
    setOpenInvoices(false);
    setOpenInvoiceDetail(true);
  }

  async function handleSave(payload: CreditCardRequest) {
    await createCard(payload);
  }

  async function handleEdit(id: string, payload: CreditCardUpdateRequest) {
    await updateCard({ id, payload });
  }

  function handleDelete(card: CreditCard) {
    setCardToDelete(card);
    setOpenDeleteDialog(true);
  }

  async function confirmDelete() {
    if (!cardToDelete) return;

    try {
      setIsDeleting(true);
      const { inactivated } = await removeCard(cardToDelete.id);
      toast.success(
        inactivated
          ? "Cartão inativado, pois ele tem lançamentos."
          : "Cartão excluído com sucesso!",
      );
      setOpenDeleteDialog(false);
      setCardToDelete(null);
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
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Cartões de crédito
          </h2>
          <p className="text-muted-foreground">
            {accountActive
              ? "Acompanhe as faturas dos cartões desta conta"
              : "Conta inativa: não é possível cadastrar cartões"}
          </p>
        </div>
        <Button variant="outline" onClick={handleOpenCreate} disabled={!accountActive}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar cartão
        </Button>
      </div>

      <CreditCardList
        data={cards}
        isLoading={isLoading}
        onCreate={handleOpenCreate}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        onViewInvoices={handleViewInvoices}
      />

      <CreditCardForm
        open={openForm}
        onOpenChange={setOpenForm}
        card={selectedCard}
        accountId={accountId}
        onSave={handleSave}
        onEdit={handleEdit}
      />

      <InvoiceListDialog
        open={openInvoices}
        onOpenChange={setOpenInvoices}
        card={invoicesCard}
        onSelectInvoice={handleSelectInvoice}
      />

      <InvoiceDetailDialog
        key={invoiceId ?? "none"}
        open={openInvoiceDetail}
        onOpenChange={setOpenInvoiceDetail}
        invoiceId={invoiceId}
        defaultAccountId={invoicesCard?.account?.id ? String(invoicesCard.account.id) : ""}
        accountsOptions={accountsOptions}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        onOpenChange={(open) => {
          setOpenDeleteDialog(open);
          if (!open) setCardToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Excluir cartão"
        description="Se o cartão tiver lançamentos, ele será inativado em vez de excluído."
        itemName={cardToDelete?.description}
        isLoading={isDeleting}
      />
    </section>
  );
}
