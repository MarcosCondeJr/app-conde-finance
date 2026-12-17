import type { TableProps } from "@/types/common/TableProps";
import type { Transaction } from "@/types/transaction/Transaction";
import { isRevenue } from "@/utils/transaction";
import { formatCurrency } from "@/utils/masks";
import { cn } from "@/lib/utils";
import { format, isToday, isYesterday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowDownLeft, ArrowUpRight, Receipt } from "lucide-react";
import { EmptyState } from "../common/EmptyState";
import { ItemMenu } from "../common/ItemMenu";
import { TransactionListSkeleton } from "./TransactionListSkeleton";

function parseAmount(value: string) {
  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? 0 : parsedValue;
}

function groupByDay(items: Transaction[]) {
  const groups = new Map<string, Transaction[]>();

  for (const transaction of items) {
    const key = transaction.transactionDate.slice(0, 10);
    groups.set(key, [...(groups.get(key) ?? []), transaction]);
  }

  return Array.from(groups.entries());
}

function dayLabel(key: string) {
  const date = new Date(`${key}T00:00:00`);

  if (isToday(date)) return "Hoje";
  if (isYesterday(date)) return "Ontem";
  return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR });
}

function dailyNet(transactions: Transaction[]) {
  return transactions.reduce((total, transaction) => {
    const amount = parseAmount(transaction.amount);
    return isRevenue(transaction)
      ? total + amount
      : total - amount;
  }, 0);
}

type CreditCardNameLookup = (creditCardId: string) => string | undefined;

function originLabel(transaction: Transaction, creditCardName?: CreditCardNameLookup) {
  if (transaction.account) {
    return transaction.account.bank.name;
  }

  const cardName =
    (transaction.creditCardId && creditCardName?.(transaction.creditCardId)) || "Cartão";
  const isInstallment = (transaction.installmentCount ?? 0) > 1;

  return isInstallment
    ? `${cardName} · ${transaction.installmentNumber}/${transaction.installmentCount}`
    : cardName;
}

export function TransactionList({
  data,
  isLoading,
  onEdit,
  onDelete,
  onCreate,
  creditCardName,
}: TableProps<Transaction> & { creditCardName?: CreditCardNameLookup }) {
  if (isLoading) {
    return <TransactionListSkeleton />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="Nenhuma transação por aqui"
        description="Registre receitas e despesas para acompanhar seu dinheiro."
        actionLabel="Adicionar transação"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="space-y-8">
      {groupByDay(data).map(([key, transactions]) => {
        const net = dailyNet(transactions);

        return (
          <section key={key} className="space-y-3">
            <div className="flex items-baseline justify-between px-1">
              <h3 className="text-xs font-medium capitalize tracking-wide text-muted-foreground">
                {dayLabel(key)}
              </h3>
              <span className="text-xs tabular-nums text-muted-foreground">
                {formatCurrency(net)}
              </span>
            </div>

            <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
              {transactions.map((transaction) => {
                const revenue = isRevenue(transaction);
                const Icon = revenue ? ArrowUpRight : ArrowDownLeft;

                return (
                  <li
                    key={transaction.id}
                    className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/40"
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        revenue
                          ? "bg-chart-2/15 text-chart-2"
                          : "bg-destructive/10 text-destructive",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {transaction.description || transaction.category.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {transaction.category.name} · {originLabel(transaction, creditCardName)} ·{" "}
                        {transaction.paymentMethod}
                      </p>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 font-semibold tabular-nums",
                        revenue ? "text-chart-2" : "text-destructive",
                      )}
                    >
                      {revenue ? "+" : "−"} {formatCurrency(parseAmount(transaction.amount))}
                    </span>

                    <ItemMenu
                      onEdit={() => onEdit?.(transaction)}
                      onDelete={() => onDelete?.(transaction)}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
