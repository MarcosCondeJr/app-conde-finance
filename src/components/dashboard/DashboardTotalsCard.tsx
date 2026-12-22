import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Wallet2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

type TotalCard = {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
};

interface DashboardTotalsCardProps {
  revenue: number;
  expense: number;
  balance: number;
  transactionCount: number;
  balanceLabel: string;
  isLoading?: boolean;
}

export function DashboardTotalsCard({
  revenue,
  expense,
  balance,
  transactionCount,
  balanceLabel,
  isLoading = false,
}: DashboardTotalsCardProps) {
  const totals: TotalCard[] = [
    {
      title: "Total de receitas",
      value: currencyFormatter.format(revenue),
      icon: TrendingUp,
      iconClassName: "bg-chart-2/15 text-chart-2",
    },
    {
      title: "Total de despesas",
      value: currencyFormatter.format(expense),
      icon: TrendingDown,
      iconClassName: "bg-destructive/10 text-destructive",
    },
    {
      title: balanceLabel,
      value: currencyFormatter.format(balance),
      icon: DollarSign,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      title: "Transações este mês",
      value: String(transactionCount),
      icon: Wallet2,
      iconClassName: "bg-muted text-muted-foreground",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {totals.map((total) => {
        const Icon = total.icon;
        return (
          <Card key={total.title} className="gap-3 py-5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {total.title}
              </CardTitle>
              <div className={`${total.iconClassName} rounded-xl p-2.5`}>
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent className="px-5">
              <div className="font-display text-3xl font-semibold tracking-tight">
                {isLoading ? (
                  <div className="h-8 w-32 animate-pulse rounded bg-muted" />
                ) : (
                  total.value
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
