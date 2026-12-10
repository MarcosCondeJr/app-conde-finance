import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInvoices } from "@/hooks/useInvoices";
import type { CreditCard } from "@/types/creditCard/CreditCard";
import type { Invoice } from "@/types/invoice/Invoice";
import { InvoiceStatus } from "@/types/invoice/InvoiceStatus";
import {
  formatIsoDate,
  formatReferenceMonth,
  invoiceStatusLabel,
} from "@/utils/invoice";
import { formatCurrency } from "@/utils/masks";
import { ChevronRight } from "lucide-react";

type InvoiceListDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: CreditCard | null;
  onSelectInvoice: (invoice: Invoice) => void;
};

function statusVariant(status: string) {
  if (status === InvoiceStatus.PAID) return "secondary" as const;
  if (status === InvoiceStatus.CLOSED) return "default" as const;
  return "outline" as const;
}

export function InvoiceListDialog({
  open,
  onOpenChange,
  card,
  onSelectInvoice,
}: InvoiceListDialogProps) {
  const { invoices, isLoading } = useInvoices(card?.id ?? null);

  const sorted = [...invoices].sort((a, b) =>
    b.referenceMonth.localeCompare(a.referenceMonth),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Faturas · {card?.description}</DialogTitle>
          <DialogDescription>
            Escolha uma fatura para ver os lançamentos.
          </DialogDescription>
        </DialogHeader>

        {isLoading && <div className="h-24 animate-pulse rounded-2xl bg-muted" />}

        {!isLoading && sorted.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Ainda não há faturas para este cartão. Elas aparecem quando você lança a primeira compra no crédito.
          </p>
        )}

        {!isLoading && sorted.length > 0 && (
          <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60">
            {sorted.map((invoice) => (
              <li key={invoice.id}>
                <button
                  type="button"
                  onClick={() => onSelectInvoice(invoice)}
                  className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      Fatura {formatReferenceMonth(invoice.referenceMonth)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Vence em {formatIsoDate(invoice.dueDate)}
                    </p>
                  </div>

                  <Badge variant={statusVariant(invoice.status)}>
                    {invoiceStatusLabel(invoice.status)}
                  </Badge>

                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatCurrency(Number(invoice.total))}
                  </span>

                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
