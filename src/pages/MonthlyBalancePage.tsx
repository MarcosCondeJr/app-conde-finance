import { BalanceCategoryTable } from "@/components/balance/BalanceCategoryTable";
import { BalanceSummary } from "@/components/balance/BalanceSummary";
import { Input } from "@/components/ui/input";
import { useMonthlyBalance } from "@/hooks/useMonthlyBalance";
import { currentMonth, formatMonthLabel } from "@/utils/month";
import { useState } from "react";

export default function MonthlyBalancePage() {
  const [month, setMonth] = useState(currentMonth());
  const { balance, isLoading } = useMonthlyBalance(month);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Balanço</h1>
          <p className="capitalize text-muted-foreground">{formatMonthLabel(month)}</p>
        </div>
        <div className="w-44">
          <Input
            type="month"
            aria-label="Mês do balanço"
            value={month}
            onChange={(event) => {
              if (event.target.value) setMonth(event.target.value);
            }}
          />
        </div>
      </div>

      {isLoading || !balance ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : (
        <>
          <BalanceSummary balance={balance} />
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold tracking-tight">Por categoria</h2>
            <BalanceCategoryTable categories={balance.categories} />
          </section>
        </>
      )}
    </div>
  );
}
