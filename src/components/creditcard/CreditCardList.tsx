import { EmptyState } from "@/components/common/EmptyState";
import { ItemMenu } from "@/components/common/ItemMenu";
import { ActiveBadge } from "@/components/common/ActiveBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CreditCard } from "@/types/creditCard/CreditCard";
import { CreditCard as CreditCardIcon } from "lucide-react";

type CreditCardListProps = {
  data: CreditCard[];
  isLoading: boolean;
  onCreate: () => void;
  onEdit: (card: CreditCard) => void;
  onDelete: (card: CreditCard) => void;
  onViewInvoices: (card: CreditCard) => void;
};

export function CreditCardList({
  data,
  isLoading,
  onCreate,
  onEdit,
  onDelete,
  onViewInvoices,
}: CreditCardListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={CreditCardIcon}
        title="Nenhum cartão por aqui"
        description="Cadastre um cartão de crédito para acompanhar as faturas."
        actionLabel="Adicionar cartão"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((card) => (
        <article
          key={card.id}
          className={cn(
            "flex min-w-0 flex-col gap-6 rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-md",
            !card.active && "opacity-70",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CreditCardIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">{card.description}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {card.account.bank.name} · {card.account.description}
                </p>
              </div>
            </div>

            <ItemMenu
              onEdit={() => onEdit(card)}
              onDelete={() => onDelete(card)}
            />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Fecha dia {card.closingDay} · vence dia {card.dueDay}
              </p>
              <ActiveBadge active={card.active} />
            </div>

            <Button variant="outline" size="sm" onClick={() => onViewInvoices(card)}>
              Faturas
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
