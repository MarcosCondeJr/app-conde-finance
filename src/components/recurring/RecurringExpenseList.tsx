import { ActiveBadge } from "@/components/common/ActiveBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import type { Account } from "@/types/account/Account";
import type { RecurringExpense } from "@/types/recurring/RecurringExpense";
import { formatCurrency } from "@/utils/masks";
import { History, Pen, Power, Repeat, Trash2 } from "lucide-react";

type RecurringExpenseListProps = {
  data: RecurringExpense[];
  isLoading: boolean;
  accounts: Account[];
  onCreate: () => void;
  onEdit: (item: RecurringExpense) => void;
  onHistory: (item: RecurringExpense) => void;
  onToggle: (item: RecurringExpense) => void;
  onDelete: (item: RecurringExpense) => void;
};

function formatMonth(month: string | null) {
  if (!month) return "";
  const [year, m] = month.split("-");
  return `${m}/${year}`;
}

export function RecurringExpenseList({
  data,
  isLoading,
  accounts,
  onCreate,
  onEdit,
  onHistory,
  onToggle,
  onDelete,
}: RecurringExpenseListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-40 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={Repeat}
        title="Nenhuma despesa recorrente"
        description="Cadastre aluguel, assinaturas e outras contas que se repetem todo mês."
        actionLabel="Nova recorrência"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((item) => {
        const account = accounts.find((acc) => String(acc.id) === String(item.accountId));

        return (
          <article
            key={item.id}
            className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{item.description}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {account ? `${account.bank.name} · ${account.description ?? ""}` : ""}
                </p>
              </div>
              <ActiveBadge active={item.active} />
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-display text-2xl font-semibold tabular-nums">
                  {formatCurrency(Number(item.amount))}
                </p>
                <p className="text-xs text-muted-foreground">
                  Vence dia {item.dueDay} · desde {formatMonth(item.startMonth)}
                  {item.endMonth ? ` até ${formatMonth(item.endMonth)}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
                <Pen className="mr-1 h-3.5 w-3.5" />
                Editar
              </Button>
              <Button variant="outline" size="sm" onClick={() => onHistory(item)}>
                <History className="mr-1 h-3.5 w-3.5" />
                Meses
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onToggle(item)}>
                <Power className="mr-1 h-3.5 w-3.5" />
                {item.active ? "Desativar" : "Ativar"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(item)}>
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                Excluir
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
