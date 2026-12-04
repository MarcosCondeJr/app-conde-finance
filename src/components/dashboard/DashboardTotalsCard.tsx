import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Wallet2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { animate } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

function AnimatedValue({ value }: { value: number | string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (typeof value !== "number" || !node) return;

    const controls = animate(0, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (current) => {
        node.textContent = Math.round(current).toLocaleString("pt-BR");
      },
    });
    return () => controls.stop();
  }, [value]);

  return <span ref={ref}>{typeof value === "number" ? null : value}</span>;
}

type TotalCard = {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconClassName: string;
};

export function DashboardTotalsCard() {
  const totals: TotalCard[] = [
    {
      title: "Total de receitas",
      value: 12,
      icon: TrendingUp,
      iconClassName: "bg-chart-2/15 text-chart-2",
    },
    {
      title: "Total de despesas",
      value: 5,
      icon: TrendingDown,
      iconClassName: "bg-destructive/10 text-destructive",
    },
    {
      title: "Saldo total",
      value: "R$ 10.000,00",
      icon: DollarSign,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      title: "Transações este mês",
      value: 45,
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
                <AnimatedValue value={total.value} />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
