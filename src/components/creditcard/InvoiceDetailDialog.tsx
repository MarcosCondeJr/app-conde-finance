import { SelectWithSearch } from "@/components/common/SelectWithSearch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useInvoice } from "@/hooks/useInvoice";
import type { Account } from "@/types/account/Account";
import type { ApiError } from "@/types/api/ApiError";
import { InvoiceStatus } from "@/types/invoice/InvoiceStatus";
import { applyErrors } from "@/utils/applyErrors";
import {
  formatIsoDate,
  formatReferenceMonth,
  invoiceStatusLabel,
} from "@/utils/invoice";
import { formatCurrency } from "@/utils/masks";
import { useState } from "react";
import { toast } from "sonner";

type InvoiceDetailDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceId: string | null;
  defaultAccountId: string;
  accountsOptions: Account[];
};

export function InvoiceDetailDialog({
  open,
  onOpenChange,
  invoiceId,
  defaultAccountId,
  accountsOptions,
}: InvoiceDetailDialogProps) {
  const { detail, isLoading, payInvoice, isPaying } = useInvoice(invoiceId);
  const [accountId, setAccountId] = useState(defaultAccountId);

  const invoice = detail?.invoice;
  const canPay = invoice?.status === InvoiceStatus.CLOSED;

  async function handlePay() {
    if (!invoice) return;

    try {
      await payInvoice({ id: String(invoice.id), accountId });
      toast.success("Fatura paga com sucesso!");
    } catch (error) {
      applyErrors(error as ApiError);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {invoice
              ? `Fatura ${formatReferenceMonth(invoice.referenceMonth)}`
              : "Fatura"}
          </DialogTitle>
          <DialogDescription>
            {invoice
              ? `Fecha em ${formatIsoDate(invoice.closingDate)} · vence em ${formatIsoDate(invoice.dueDate)}`
              : "Carregando fatura..."}
          </DialogDescription>
        </DialogHeader>

        {isLoading && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}

        {invoice && detail && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/30 p-4">
              <div>
                <p className="text-xs text-muted-foreground">Total da fatura</p>
                <p className="font-display text-2xl font-semibold tabular-nums">
                  {formatCurrency(Number(invoice.total))}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge variant="outline">{invoiceStatusLabel(invoice.status)}</Badge>
                {invoice.paidAt && (
                  <p className="text-xs text-muted-foreground">
                    Paga em {formatIsoDate(invoice.paidAt)}
                  </p>
                )}
              </div>
            </div>

            {canPay && (
              <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
                <Field>
                  <FieldLabel htmlFor="invoiceAccount">Pagar com a conta</FieldLabel>
                  <SelectWithSearch
                    items={accountsOptions}
                    value={accountId}
                    placeholder="Selecionar conta"
                    searchPlaceholder="Buscar conta..."
                    emptyMessage="Nenhuma conta encontrada"
                    getValue={(account) => String(account.id)}
                    getLabel={(account) =>
                      `${account.bank.name} - ${account.description ?? ""}`
                    }
                    onChange={setAccountId}
                  />
                </Field>
                <Button onClick={handlePay} disabled={isPaying || !accountId}>
                  {isPaying ? <Spinner /> : "Pagar fatura"}
                </Button>
              </div>
            )}

            {invoice.status === InvoiceStatus.OPEN && (
              <p className="text-sm text-muted-foreground">
                Esta fatura ainda está aberta. O pagamento fica disponível depois do fechamento.
              </p>
            )}

            <div>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Lançamentos
              </h3>
              {detail.transactions.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum lançamento nesta fatura.</p>
              ) : (
                <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60">
                  {detail.transactions.map((transaction) => {
                    const isInstallment =
                      (transaction.installmentCount ?? 0) > 1;

                    return (
                      <li
                        key={transaction.id}
                        className="flex items-center gap-4 px-4 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">
                            {transaction.description || transaction.category.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {formatIsoDate(transaction.transactionDate)} · {transaction.category.name}
                            {isInstallment &&
                              ` · parcela ${transaction.installmentNumber}/${transaction.installmentCount}`}
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold tabular-nums text-destructive">
                          − {formatCurrency(Number(transaction.amount))}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
