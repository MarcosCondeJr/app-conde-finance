import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBudgetHistory } from "@/hooks/useBudget";
import type { Category } from "@/types/category/Category";
import type { ApiError } from "@/types/api/ApiError";
import { applyErrors } from "@/utils/applyErrors";
import { formatMonthLabel } from "@/utils/month";
import { formatCurrency } from "@/utils/masks";
import { Gauge, Trash2 } from "lucide-react";
import { toast } from "sonner";

type BudgetHistoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
};

export function BudgetHistoryDialog({ open, onOpenChange, category }: BudgetHistoryDialogProps) {
  const { history, isLoading, removeBudget } = useBudgetHistory(category?.id ?? null);

  async function handleRemove(id: string) {
    try {
      await removeBudget(id);
      toast.success("Registro de limite excluído.");
    } catch (error) {
      applyErrors(error as ApiError);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Limites de {category?.name}</DialogTitle>
          <DialogDescription>
            Cada limite vale a partir do mês indicado, até o próximo registro.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        ) : history.length === 0 ? (
          <EmptyState
            icon={Gauge}
            title="Nenhum limite definido"
            description="Defina um limite mensal ao editar esta categoria."
          />
        ) : (
          <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60">
            {history.map((item) => (
              <li key={item.id} className="flex items-center gap-4 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium capitalize">{formatMonthLabel(item.startMonth)}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.amount === null ? "Sem limite a partir daqui" : "Limite mensal"}
                  </p>
                </div>

                {item.amount !== null && (
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatCurrency(Number(item.amount))}
                  </span>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 rounded-full"
                  onClick={() => handleRemove(item.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Excluir registro de limite</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
