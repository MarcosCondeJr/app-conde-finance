import { Building2 } from "lucide-react";
import type { Bank } from "@/types/bank/Bank";
import type { TableProps } from "@/types/common/TableProps";
import { ActiveBadge } from "../common/ActiveBadge";
import { EmptyState } from "../common/EmptyState";
import { ItemMenu } from "../common/ItemMenu";
import { BankListSkeleton } from "./BankListSkeleton";

export function BankList({
  data,
  isLoading,
  onEdit,
  onDelete,
  onCreate,
}: TableProps<Bank>) {
  if (isLoading) {
    return <BankListSkeleton />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="Nenhum banco por aqui"
        description="Cadastre os bancos onde você tem conta."
        actionLabel="Adicionar banco"
        onAction={onCreate}
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((bank) => (
        <article
          key={bank.id}
          className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-4 shadow-sm transition-shadow duration-300 hover:shadow-md"
        >
          <div className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 px-2 font-display text-sm font-semibold text-primary">
            {bank.code}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{bank.name}</p>
            <div className="mt-1">
              <ActiveBadge active={bank.active} />
            </div>
          </div>

          <ItemMenu
            onEdit={() => onEdit?.(bank)}
            onDelete={() => onDelete?.(bank)}
            toggle={{ active: bank.active }}
          />
        </article>
      ))}
    </div>
  );
}
