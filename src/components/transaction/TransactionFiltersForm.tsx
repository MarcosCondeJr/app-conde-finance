import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Category } from "@/types/category/Category";
import { PaymentMethod } from "@/types/transaction/PaymentMethod";
import { TransactionType } from "@/types/transaction/TransactionType";
import { Eraser, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

type TransactionFiltersFormProps = {
  description: string;
  categoryId: string;
  transactionType: string;
  paymentMethod: string;
  categories: Category[];
  onChange: (name: string, value: string) => void;
  onClear: () => void;
};

export function TransactionFiltersForm({
  description,
  categoryId,
  transactionType,
  paymentMethod,
  categories,
  onChange,
  onClear,
}: TransactionFiltersFormProps) {
  const [open, setOpen] = useState(false);

  const activeCount = [description, categoryId, transactionType, paymentMethod].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Filtros
          {activeCount > 0 && (
            <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>

        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <Eraser className="mr-2 h-4 w-4" />
            Limpar filtros
          </Button>
        )}
      </div>

      <div
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="grid gap-4 rounded-2xl border border-border/60 bg-card p-4 md:grid-cols-2 xl:grid-cols-4">
          <Input
            placeholder="Buscar por descrição"
            aria-label="Buscar por descrição"
            value={description}
            onChange={(event) => onChange("description", event.target.value)}
          />

          <Select
            value={categoryId || "all"}
            onValueChange={(value) => onChange("categoryId", value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-full" aria-label="Categoria">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={transactionType || "all"}
            onValueChange={(value) => onChange("transactionType", value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-full" aria-label="Tipo">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Receitas e despesas</SelectItem>
              <SelectItem value={TransactionType.REVENUE}>Receita</SelectItem>
              <SelectItem value={TransactionType.EXPENSE}>Despesa</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={paymentMethod || "all"}
            onValueChange={(value) => onChange("paymentMethod", value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-full" aria-label="Forma de pagamento">
              <SelectValue placeholder="Forma de pagamento" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as formas</SelectItem>
              <SelectItem value={PaymentMethod.PIX}>Pix</SelectItem>
              <SelectItem value={PaymentMethod.DEBIT}>Débito</SelectItem>
              <SelectItem value={PaymentMethod.CREDIT}>Crédito</SelectItem>
            </SelectContent>
          </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
