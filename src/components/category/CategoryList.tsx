import { ArrowDownCircle, ArrowUpCircle, Tags } from "lucide-react";
import type { Category } from "@/types/category/Category";
import { CategoryType } from "@/types/category/CategoryType";
import type { TableProps } from "@/types/common/TableProps";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { CategoryTypeBadge } from "../common/CategoryTypeBadge";
import { EmptyState } from "../common/EmptyState";
import { ItemMenu } from "../common/ItemMenu";
import { CategoryListSkeleton } from "./CategoryListSkeleton";

export function CategoryList({
  data,
  isLoading,
  onEdit,
  onDelete,
  onCreate,
  onViewLimits,
}: TableProps<Category> & { onViewLimits?: (category: Category) => void }) {
  if (isLoading) {
    return <CategoryListSkeleton />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={Tags}
        title="Nenhuma categoria por aqui"
        description="Crie categorias para organizar suas receitas e despesas."
        actionLabel="Adicionar categoria"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((category) => {
        const isExpense = category.categoryType === CategoryType.EXPENSE;
        const Icon = isExpense ? ArrowDownCircle : ArrowUpCircle;

        return (
          <article
            key={category.id}
            className="flex min-w-0 items-center gap-4 rounded-2xl border border-border/60 bg-card p-4 shadow-sm transition-shadow duration-300 hover:shadow-md"
          >
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                isExpense
                  ? "bg-destructive/10 text-destructive"
                  : "bg-chart-2/15 text-chart-2",
              )}
            >
              <Icon className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{category.name}</p>
              <div className="mt-1">
                <CategoryTypeBadge type={category.categoryType} />
              </div>
            </div>

            {isExpense && onViewLimits && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewLimits(category)}
              >
                Limites
              </Button>
            )}

            <ItemMenu
              onEdit={() => onEdit?.(category)}
              onDelete={() => onDelete?.(category)}
            />
          </article>
        );
      })}
    </div>
  );
}
