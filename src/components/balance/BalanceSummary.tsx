import type { MonthlyBalance } from "@/types/balance/MonthlyBalance";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/masks";

type BalanceSummaryProps = {
  balance: MonthlyBalance;
};

function toNumber(value: string | number) {
  return Number(value) || 0;
}

export function BalanceSummary({ balance }: BalanceSummaryProps) {
  const cards = [
    { label: "Receitas", value: toNumber(balance.revenue), tone: "text-chart-2" },
    { label: "Despesas", value: toNumber(balance.expense), tone: "text-destructive" },
    { label: "Resultado", value: toNumber(balance.result), tone: "" },
    { label: "Pode gastar", value: toNumber(balance.freeToSpend), tone: "" },
  ];

  const lines = [
    { label: "Guardado em caixinha", value: toNumber(balance.savedToSavings) },
    { label: "Uso de reserva", value: toNumber(balance.withdrawnFromSavings) },
    { label: "Recorrências ainda não geradas", value: toNumber(balance.pendingRecurring) },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="space-y-1 rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
          >
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p
              className={cn(
                "font-display text-2xl font-semibold tracking-tight tabular-nums",
                card.tone,
                card.label === "Resultado" && card.value < 0 && "text-destructive",
              )}
            >
              {formatCurrency(card.value)}
            </p>
          </div>
        ))}
      </div>

      <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
        {lines.map((line) => (
          <li key={line.label} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-muted-foreground">{line.label}</span>
            <span className="font-medium tabular-nums">{formatCurrency(line.value)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        "Pode gastar" = resultado + uso de reserva − guardado em caixinha − recorrências ainda não geradas.
      </p>
    </div>
  );
}
