import type { Account } from "@/types/account/Account";
import type { TableProps } from "@/types/common/TableProps";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/masks";
import { PATHS } from "@/routes/paths";
import { Building2, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { ActiveBadge } from "../common/ActiveBadge";
import { EmptyState } from "../common/EmptyState";
import { ItemMenu } from "../common/ItemMenu";
import { AccountListSkeleton } from "./AccountListSkeleton";

function parseAmount(value: string) {
  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? 0 : parsedValue;
}

export function AccountList({
  data,
  isLoading,
  onEdit,
  onDelete,
  onCreate,
}: TableProps<Account>) {
  if (isLoading) {
    return <AccountListSkeleton />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="Nenhuma conta por aqui"
        description="Cadastre uma conta para acompanhar o saldo."
        actionLabel="Adicionar conta"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((account) => {
        const balance = parseAmount(account.balance);

        return (
          <article
            key={account.id}
            className="flex min-w-0 flex-col gap-6 rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`${PATHS.accounts}/${account.id}`}
                className="flex min-w-0 items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{account.bank.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {account.description || `Código ${account.bank.code}`}
                  </p>
                </div>
              </Link>

              <ItemMenu
                onEdit={() => onEdit?.(account)}
                onDelete={() => onDelete?.(account)}
                toggle={{ active: account.active }}
              />
            </div>

            <Link
              to={`${PATHS.accounts}/${account.id}`}
              className="flex items-end justify-between gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div>
                <p className="text-xs text-muted-foreground">Saldo</p>
                <p
                  className={cn(
                    "font-display text-2xl font-semibold tracking-tight tabular-nums",
                    balance >= 0 ? "text-chart-2" : "text-destructive",
                  )}
                >
                  {formatCurrency(balance)}
                </p>
                {account.savingsBalance !== undefined && (
                  <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                    Caixinha · {formatCurrency(Number(account.savingsBalance))}
                  </p>
                )}
              </div>
              <ActiveBadge active={account.active} />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
