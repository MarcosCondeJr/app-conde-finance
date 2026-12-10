import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useRecurringExpense } from "@/hooks/useRecurringExpense";
import { RecurringExpenseService } from "@/services/recurringExpense.service";
import type { RecurringExpense } from "@/types/recurring/RecurringExpense";
import type { RecurringExpenseMonth } from "@/types/recurring/RecurringExpenseMonth";
import { applyErrors } from "@/utils/applyErrors";
import type { ApiError } from "@/types/api/ApiError";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

type RecurringHistoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recurring: RecurringExpense | null;
};

function formatMonth(month: string) {
  const [year, m] = month.split("-");
  return `${m}/${year}`;
}

function statusLabel(status: string) {
  switch (status) {
    case "GENERATED":
      return "Gerado";
    case "SKIPPED":
      return "Pulado";
    case "REMOVED":
      return "Lançamento excluído";
    default:
      return status;
  }
}

export function RecurringHistoryDialog({ open, onOpenChange, recurring }: RecurringHistoryDialogProps) {
  const { skipMonth, reopenMonth } = useRecurringExpense();
  const [skipInput, setSkipInput] = useState("");

  const { data: months = [], isLoading } = useQuery<RecurringExpenseMonth[]>({
    queryKey: ["get-recurring-months", recurring?.id],
    queryFn: () => RecurringExpenseService.getMonths(String(recurring?.id)),
    enabled: !!recurring && open,
  });

  const sorted = [...months].sort((a, b) => b.month.localeCompare(a.month));

  async function handleSkip() {
    if (!recurring || !skipInput) return;

    try {
      await skipMonth({ id: String(recurring.id), month: skipInput });
      toast.success(`Mês ${formatMonth(skipInput)} pulado. Nenhum lançamento foi criado.`);
      setSkipInput("");
    } catch (error) {
      applyErrors(error as ApiError);
    }
  }

  async function handleReopen(month: string) {
    if (!recurring) return;

    try {
      await reopenMonth({ id: String(recurring.id), month });
      toast.success(`Mês ${formatMonth(month)} reaberto. Gere o mês para criar o lançamento.`);
    } catch (error) {
      applyErrors(error as ApiError);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Meses de {recurring?.description}</DialogTitle>
          <DialogDescription>
            Pular um mês não cria lançamento. Reabrir permite gerar o mês de novo.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label htmlFor="skipMonth" className="mb-1 block text-sm font-medium">
              Pular mês
            </label>
            <Input
              id="skipMonth"
              type="month"
              value={skipInput}
              onChange={(e) => setSkipInput(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={handleSkip} disabled={!skipInput}>
            Pular
          </Button>
        </div>

        {isLoading && <div className="h-24 animate-pulse rounded-2xl bg-muted" />}

        {!isLoading && sorted.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhum mês processado ainda. Use "Gerar mês" na página para criar os lançamentos.
          </p>
        )}

        {!isLoading && sorted.length > 0 && (
          <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60">
            {sorted.map((item) => (
              <li key={item.month} className="flex items-center gap-3 px-4 py-3">
                <span className="flex-1 font-medium">{formatMonth(item.month)}</span>
                <Badge variant={item.status === "GENERATED" ? "default" : "outline"}>
                  {statusLabel(item.status)}
                </Badge>
                {item.status !== "GENERATED" && (
                  <Button variant="ghost" size="sm" onClick={() => handleReopen(item.month)}>
                    Reabrir
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
