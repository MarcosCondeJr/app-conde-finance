import { EmptyState } from "@/components/common/EmptyState";
import type { CategoryBalance } from "@/types/balance/CategoryBalance";
import { CategoryType } from "@/types/category/CategoryType";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/masks";
import { Tags } from "lucide-react";

type BalanceCategoryTableProps = {
  categories: CategoryBalance[];
};

function toNumber(value: string | number | null) {
  return value === null ? null : Number(value);
}

export function BalanceCategoryTable({ categories }: BalanceCategoryTableProps) {
  if (categories.length === 0) {
    return (
      <EmptyState
        icon={Tags}
        title="Nenhuma movimentação neste mês"
        description="Lançamentos e limites do mês aparecem aqui."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Categoria</th>
            <th className="px-4 py-3 text-right font-medium">Total</th>
            <th className="px-4 py-3 text-right font-medium">Limite</th>
            <th className="px-4 py-3 text-right font-medium">Restante</th>
            <th className="px-4 py-3 font-medium">Uso</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {categories.map((item) => {
            const limit = toNumber(item.limit);
            const percent = toNumber(item.percentUsed) ?? 0;
            const isExpense = item.categoryType === CategoryType.EXPENSE;

            return (
              <tr key={item.categoryId} className={cn(item.overLimit && "bg-destructive/5")}>
                <td className="px-4 py-3 font-medium">{item.name}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatCurrency(Number(item.total))}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {limit === null ? "—" : formatCurrency(limit)}
                </td>
                <td
                  className={cn(
                    "px-4 py-3 text-right tabular-nums",
                    item.overLimit && "font-semibold text-destructive",
                  )}
                >
                  {item.remaining === null ? "—" : formatCurrency(Number(item.remaining))}
                </td>
                <td className="px-4 py-3">
                  {isExpense && limit !== null ? (
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-full min-w-24 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            item.overLimit ? "bg-destructive" : "bg-primary",
                          )}
                          style={{ width: `${Math.min(percent, 100)}%` }}
                        />
                      </div>
                      <span className="w-12 text-right text-xs tabular-nums">
                        {Math.round(percent)}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Sem limite</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
