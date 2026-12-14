import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import type { Account } from "@/types/account/Account";
import type { Savings } from "@/types/savings/Savings";
import type { Transfer } from "@/types/transfer/Transfer";
import { TransferType } from "@/types/transfer/TransferType";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/masks";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Trash2 } from "lucide-react";

type TransferListProps = {
  data: Transfer[];
  isLoading: boolean;
  accountId: string;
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

type TransferDirection = "in" | "out";

function transferDirection(transfer: Transfer, accountId: string): TransferDirection | null {
  if (transfer.transferType !== TransferType.ACCOUNT_TO_ACCOUNT) return null;
  if (String(transfer.toAccountId) === accountId) return "in";
  if (String(transfer.fromAccountId) === accountId) return "out";
  return null;
}

type DirectionStyle = {
  label: string;
  className: string;
  icon: typeof ArrowUpRight;
};

const directionStyle: Record<TransferDirection, DirectionStyle> = {
  in: {
    label: "Entrou na conta",
    className: "bg-chart-2/10 text-chart-2",
    icon: ArrowDownLeft,
  },
  out: {
    label: "Saiu da conta",
    className: "bg-destructive/10 text-destructive",
    icon: ArrowUpRight,
  },
};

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
  accountId,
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
      {data.map((transfer) => {
        const direction = transferDirection(transfer, accountId);
        const style = direction ? directionStyle[direction] : null;

        return (
          <li key={transfer.id} className="flex items-center gap-4 px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-medium">
                  {typeLabel[transfer.transferType] ?? transfer.transferType}
                  {transfer.reason ? ` · ${transfer.reason}` : ""}
                </p>
                {style && (
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                      style.className,
                    )}
                  >
                    <style.icon className="h-3 w-3" />
                    {style.label}
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {transfer.transferDate.slice(0, 10).split("-").reverse().join("/")}
                {" · "}
                {transferDetail(transfer, accounts, savings)}
              </p>
            </div>

            <span
              className={cn(
                "shrink-0 font-semibold tabular-nums",
                direction === "in" && "text-chart-2",
                direction === "out" && "text-destructive",
              )}
            >
              {direction === "in" && "+ "}
              {direction === "out" && "- "}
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
        );
      })}
    </ul>
  );
}
