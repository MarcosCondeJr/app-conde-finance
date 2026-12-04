import { useMemo, type ReactNode } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "motion/react";
import { useAuth } from "@/contexts/AuthContext";
import { BalanceAccountChart } from "@/components/dashboard/BalanceAccountChart";
import { ChartContainar } from "@/components/dashboard/ChartContainar";
import { DashboardTotalsCard } from "@/components/dashboard/DashboardTotalsCard";
import { ExpenseCategoriesChart } from "@/components/dashboard/ExpenseCategories";
import { RevenueExpenseChart } from "@/components/dashboard/RevenueExpenseChart";
import { useAccount } from "@/hooks/useAccount";
import { useCategory } from "@/hooks/useCategory";
import { useTransaction } from "@/hooks/useTransaction";
import { TransactionType } from "@/types/transaction/TransactionType";

function parseCurrencyNumber(value?: string) {
  const normalizedValue = String(value ?? "0")
    .replace(/\./g, "")
    .replace(",", ".");
  const parsedValue = Number(normalizedValue);
  return Number.isNaN(parsedValue) ? 0 : parsedValue;
}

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
  const monthLabel = format(new Date(), "MMMM 'de' yyyy", { locale: ptBR });
  const { accounts, isLoading: isLoadingAccounts } = useAccount();
  const { categories, isLoading: isLoadingCategories } = useCategory();
  const { transactions, isLoading: isLoadingTransactions } = useTransaction();

  const accountChartData = useMemo(
    () =>
      accounts.map((account) => ({
        id: account.id,
        name: account.description || account.bank.name,
        balance: parseCurrencyNumber(account.balance),
      })),
    [accounts]
  );

  const categoryChartData = useMemo(
    () =>
      categories.map((category) => ({
        id: category.id,
        name: category.name,
      })),
    [categories]
  );

  const transactionChartData = useMemo(
    () =>
      transactions.map((transaction) => ({
        id: transaction.id,
        amount: parseCurrencyNumber(transaction.amount),
        type:
          transaction.transactionType === TransactionType.REVENUE
            ? "receita"
            : "despesa" as "receita" | "despesa",
        date: transaction.transactionDate,
        categoryId: transaction.category.id,
      })),
    [transactions]
  );

  return (
    <div className="space-y-8">
      <FadeIn>
        <p className="text-sm font-medium text-primary">
          {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          {firstName ? `Olá, ${firstName}` : "Olá"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Um resumo rápido do seu dinheiro.
        </p>
      </FadeIn>

      <FadeIn delay={0.08}>
        <DashboardTotalsCard />
      </FadeIn>

      <FadeIn delay={0.16}>
        <div className="grid gap-6 xl:grid-cols-2">
          <ChartContainar
            title="Receitas x despesas"
            description="Evolução mensal das movimentações cadastradas."
            isLoading={isLoadingTransactions}
          >
            <RevenueExpenseChart transactions={transactionChartData} />
          </ChartContainar>

          <ChartContainar
            title="Saldo por conta"
            description="Comparativo de saldo atual entre suas contas."
            isLoading={isLoadingAccounts}
          >
            <BalanceAccountChart accounts={accountChartData} />
          </ChartContainar>
        </div>
      </FadeIn>

      <FadeIn delay={0.24}>
        <ChartContainar
          title="Despesas por categoria"
          description="Top 5 categorias com maior volume de despesas."
          isLoading={isLoadingTransactions || isLoadingCategories}
        >
          <ExpenseCategoriesChart
            transactions={transactionChartData}
            categories={categoryChartData}
          />
        </ChartContainar>
      </FadeIn>
    </div>
  );
}
