import { useMemo } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import type { ChartConfig } from "@/components/ui/chart"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { DashboardMonthlySeriesItem } from "@/types/dashboard/Dashboard"

interface RevenueExpenseChartProps {
  series: DashboardMonthlySeriesItem[]
}

const chartConfig = {
  receita: {
    label: "Receita",
    color: "var(--dashboard-chart-revenue)",
  },
  despesa: {
    label: "Despesa",
    color: "var(--dashboard-chart-expense)",
  },
} satisfies ChartConfig

function monthAxisLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number)
  return format(new Date(year, monthNumber - 1, 1), "MMM yy", { locale: ptBR })
}

export function RevenueExpenseChart({ series }: RevenueExpenseChartProps) {
  const data = useMemo(
    () =>
      series.map((item) => ({
        mes: monthAxisLabel(item.month),
        receita: item.revenue,
        despesa: item.expense,
      })),
    [series]
  )

  const hasMovement = data.some((item) => item.receita > 0 || item.despesa > 0)

  if (!hasMovement) {
    return (
      <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        Nenhuma transação encontrada para montar o gráfico.
      </div>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="h-[260px] w-full min-w-0">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="fillReceita" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-receita)" stopOpacity={0.2} />
            <stop offset="95%" stopColor="var(--color-receita)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fillDespesa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-despesa)" stopOpacity={0.2} />
            <stop offset="95%" stopColor="var(--color-despesa)" stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.4} />

        <XAxis
          dataKey="mes"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fontSize: 12 }}
        />

        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fontSize: 12 }}
          tickFormatter={(v) =>
            new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
              notation: "compact",
            }).format(v)
          }
        />

        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) =>
                new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(Number(value))
              }
            />
          }
        />

        <ChartLegend content={<ChartLegendContent />} />

        <Area
          dataKey="receita"
          type="monotone"
          fill="url(#fillReceita)"
          stroke="var(--color-receita)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />

        <Area
          dataKey="despesa"
          type="monotone"
          fill="url(#fillDespesa)"
          stroke="var(--color-despesa)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </AreaChart>
    </ChartContainer>
  )
}
