import { useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/contexts/AuthContext";
import { BalanceAccountChart } from "@/components/dashboard/BalanceAccountChart";
import { BalanceScopeFilter } from "@/components/dashboard/BalanceScopeFilter";
import { ChartContainar } from "@/components/dashboard/ChartContainar";
import { DashboardTotalsCard } from "@/components/dashboard/DashboardTotalsCard";
import { ExpenseCategoriesChart } from "@/components/dashboard/ExpenseCategories";
import { RevenueExpenseChart } from "@/components/dashboard/RevenueExpenseChart";
import { Input } from "@/components/ui/input";
import { useDashboard } from "@/hooks/useDashboard";
import type { BalanceScope } from "@/types/dashboard/Dashboard";
import { balanceForScope } from "@/utils/dashboard";
import { currentMonth, formatMonthLabel } from "@/utils/month";

const BALANCE_LABELS: Record<BalanceScope, string> = {
  all: "Saldo total",
  accounts: "Saldo em contas",
  savings: "Total em caixinhas",
};

function FadeIn({ delay = 0, children }: { delay?: number; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "";
  const [month, setMonth] = useState(currentMonth());
  const [scope, setScope] = useState<BalanceScope>("all");
  const { dashboard, isLoading } = useDashboard(month);

  const activeAccounts = useMemo(
    () => (dashboard?.accounts ?? []).filter((account) => account.active),
    [dashboard]
  );

  const accountChartData = useMemo(
    () =>
      activeAccounts.map((account) => ({
        id: account.id,
        name: account.description || account.bankName,
        balance: balanceForScope(account, scope),
      })),
    [activeAccounts, scope]
  );

  const scopedBalance = useMemo(
    () => accountChartData.reduce((acc, account) => acc + account.balance, 0),
    [accountChartData]
  );

  const monthLabel = formatMonthLabel(month);

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium capitalize text-primary">{monthLabel}</p>
            <h1 className="font-display text-4xl font-semibold tracking-tight">
              {firstName ? `Olá, ${firstName}` : "Olá"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Um resumo rápido do seu dinheiro.
            </p>
          </div>
          <div className="w-44">
            <Input
              type="month"
              aria-label="Mês do dashboard"
              max={currentMonth()}
              value={month}
              onChange={(event) => {
                const next = event.target.value;
                if (next && next <= currentMonth()) setMonth(next);
              }}
            />
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.08}>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BalanceScopeFilter value={scope} onChange={setScope} />
          </div>
          <DashboardTotalsCard
            revenue={dashboard?.totals.revenue ?? 0}
            expense={dashboard?.totals.expense ?? 0}
            balance={scopedBalance}
            transactionCount={dashboard?.totals.transactionCount ?? 0}
            balanceLabel={BALANCE_LABELS[scope]}
            isLoading={isLoading}
          />
        </div>
      </FadeIn>

      <FadeIn delay={0.16}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <ChartContainar
            title="Receitas x despesas"
            description="Últimos 6 meses até o mês escolhido."
            isLoading={isLoading}
          >
            <RevenueExpenseChart series={dashboard?.monthlySeries ?? []} />
          </ChartContainar>

          <ChartContainar
            title="Saldo por conta"
            description="Comparativo de saldo atual entre suas contas ativas."
            isLoading={isLoading}
          >
            <BalanceAccountChart accounts={accountChartData} />
          </ChartContainar>
        </div>
      </FadeIn>

      <FadeIn delay={0.24}>
        <ChartContainar
          title="Despesas por categoria"
          description="Top 5 categorias com maior volume de despesas no mês."
          isLoading={isLoading}
        >
          <ExpenseCategoriesChart categories={dashboard?.topExpenseCategories ?? []} />
        </ChartContainar>
      </FadeIn>
    </div>
  );
}
