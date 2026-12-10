import { ActiveBadge } from "@/components/common/ActiveBadge";
import type { Account } from "@/types/account/Account";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/masks";

type AccountSummaryProps = {
  account: Account;
};

export function AccountSummary({ account }: AccountSummaryProps) {
  const balance = Number(account.balance) || 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1 rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
        <p className="text-xs text-muted-foreground">Saldo</p>
        <p
          className={cn(
            "font-display text-3xl font-semibold tracking-tight tabular-nums",
            balance >= 0 ? "text-chart-2" : "text-destructive",
          )}
        >
          {formatCurrency(balance)}
        </p>
      </div>

      {account.savingsBalance !== undefined && (
        <div className="space-y-1 rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
          <p className="text-xs text-muted-foreground">Total em caixinhas</p>
          <p className="font-display text-3xl font-semibold tracking-tight tabular-nums">
            {formatCurrency(Number(account.savingsBalance))}
          </p>
        </div>
      )}

      <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
        <p className="text-sm text-muted-foreground">Situação</p>
        <ActiveBadge active={account.active} />
      </div>
    </div>
  );
}
