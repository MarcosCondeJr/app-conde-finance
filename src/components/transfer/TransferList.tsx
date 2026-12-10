import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import type { Account } from "@/types/account/Account";
import type { Savings } from "@/types/savings/Savings";
import type { Transfer } from "@/types/transfer/Transfer";
import { TransferType } from "@/types/transfer/TransferType";
import { formatCurrency } from "@/utils/masks";
import { ArrowLeftRight, Trash2 } from "lucide-react";

type TransferListProps = {
  data: Transfer[];
  isLoading: boolean;
  accounts: Account[];
  savings: Savings[];
  onCreate: () => void;
  onDelete: (transfer: Transfer) => void;
};

const typeLabel: Record<string, string> = {
  [TransferType.ACCOUNT_TO_SAVINGS]: "Para a caixinha",
  [TransferType.SAVINGS_TO_ACCOUNT]: "Da caixinha",
  [TransferType.SAVINGS_TO_SAVINGS]: "Entre caixinhas",
  [TransferType.ACCOUNT_TO_ACCOUNT]: "Para outra conta",
};

function accountName(accounts: Account[], id: string | null) {
  if (!id) return "";
  const account = accounts.find((item) => String(item.id) === String(id));
  return account ? `${account.bank.name} - ${account.description ?? ""}` : "";
}

function savingsName(savings: Savings[], id: string | null) {
  if (!id) return "";
  return savings.find((item) => String(item.id) === String(id))?.name ?? "Caixinha";
}

function transferDetail(transfer: Transfer, accounts: Account[], savings: Savings[]) {
  switch (transfer.transferType) {
    case TransferType.ACCOUNT_TO_SAVINGS:
      return `Conta → ${savingsName(savings, transfer.toSavingsId)}`;
    case TransferType.SAVINGS_TO_ACCOUNT:
      return `${savingsName(savings, transfer.fromSavingsId)} → conta`;
    case TransferType.SAVINGS_TO_SAVINGS:
      return `${savingsName(savings, transfer.fromSavingsId)} → ${savingsName(savings, transfer.toSavingsId)}`;
    default:
      return `${accountName(accounts, transfer.fromAccountId)} → ${accountName(accounts, transfer.toAccountId)}`;
  }
}

export function TransferList({
  data,
  isLoading,
  accounts,
  savings,
  onCreate,
  onDelete,
}: TransferListProps) {
  if (isLoading) {
    return <div className="h-24 animate-pulse rounded-2xl bg-muted" />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={ArrowLeftRight}
        title="Nenhuma transferência neste mês"
        description="Use transferências para mover dinheiro entre a conta e suas caixinhas."
        actionLabel="Nova transferência"
        onAction={onCreate}
      />
    );
  }

  return (
    <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
      {data.map((transfer) => (
        <li key={transfer.id} className="flex items-center gap-4 px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">
              {typeLabel[transfer.transferType] ?? transfer.transferType}
              {transfer.reason ? ` · ${transfer.reason}` : ""}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {transfer.transferDate.slice(0, 10).split("-").reverse().join("/")}
              {" · "}
              {transferDetail(transfer, accounts, savings)}
            </p>
          </div>

          <span className="shrink-0 font-semibold tabular-nums">
            {formatCurrency(Number(transfer.amount))}
          </span>

          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 rounded-full"
            onClick={() => onDelete(transfer)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Excluir transferência</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
