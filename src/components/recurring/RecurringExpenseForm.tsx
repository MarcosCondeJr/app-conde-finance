import { SelectWithSearch } from "@/components/common/SelectWithSearch";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { Account } from "@/types/account/Account";
import type { ApiError } from "@/types/api/ApiError";
import type { Category } from "@/types/category/Category";
import { CategoryType } from "@/types/category/CategoryType";
import type { RecurringExpense } from "@/types/recurring/RecurringExpense";
import type {
  RecurringExpenseRequest,
  RecurringExpenseUpdateRequest,
} from "@/types/recurring/RecurringExpenseRequest";
import { applyErrors } from "@/utils/applyErrors";
import {
  maskCurrencyBRL,
  normalizeDecimalCurrency,
  unmaskCurrencyToDecimal,
} from "@/utils/masks";
import {
  recurringExpenseSchema,
  type RecurringExpenseFormValues,
} from "@/schemas/recurring/recurringExpense.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

type RecurringExpenseFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recurring?: RecurringExpense;
  accountsOptions: Account[];
  categoriesOptions: Category[];
  onSave: (payload: RecurringExpenseRequest) => Promise<unknown>;
  onEdit: (id: string, payload: RecurringExpenseUpdateRequest) => Promise<unknown>;
};

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function RecurringExpenseForm({
  open,
  onOpenChange,
  recurring,
  accountsOptions,
  categoriesOptions,
  onSave,
  onEdit,
}: RecurringExpenseFormProps) {
  const isEdit = !!recurring;
  const expenseCategories = categoriesOptions.filter(
    (category) => category.categoryType === CategoryType.EXPENSE,
  );

  const defaultValues = useMemo<RecurringExpenseFormValues>(
    () => ({
      description: recurring?.description ?? "",
      amount: normalizeDecimalCurrency(recurring?.amount),
      categoryId: recurring?.categoryId ? String(recurring.categoryId) : "",
      accountId: recurring?.accountId ? String(recurring.accountId) : "",
      dueDay: recurring ? String(recurring.dueDay) : "",
      startMonth: recurring?.startMonth ?? currentMonth(),
      endMonth: recurring?.endMonth ?? "",
    }),
    [recurring],
  );

  const {
    control,
    handleSubmit,
    register,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RecurringExpenseFormValues>({
    resolver: zodResolver(recurringExpenseSchema),
    defaultValues,
    mode: "onSubmit",
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = async (data: RecurringExpenseFormValues) => {
    try {
      if (recurring) {
        const payload: RecurringExpenseUpdateRequest = {
          description: data.description,
          amount: data.amount,
          categoryId: data.categoryId,
          dueDay: Number(data.dueDay),
        };
        if (data.endMonth) payload.endMonth = data.endMonth;

        await onEdit(recurring.id, payload);
        toast.success("Recorrência atualizada. A mudança vale para os próximos meses.");
      } else {
        const payload: RecurringExpenseRequest = {
          description: data.description,
          amount: data.amount,
          categoryId: data.categoryId,
          accountId: data.accountId,
          dueDay: Number(data.dueDay),
          startMonth: data.startMonth,
        };
        if (data.endMonth) payload.endMonth = data.endMonth;

        await onSave(payload);
        toast.success("Recorrência cadastrada com sucesso!");
      }
      onOpenChange(false);
    } catch (err) {
      applyErrors(err as ApiError, setError);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar recorrência" : "Nova despesa recorrente"}</DialogTitle>
          <DialogDescription>
            Cada mês gera um lançamento de despesa na conta, na data do vencimento.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="recurringDescription">Descrição</FieldLabel>
              <Input
                id="recurringDescription"
                placeholder="Ex: Aluguel"
                {...register("description")}
              />
              {errors.description?.message && <FieldError errors={[errors.description]} />}
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="amount"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="recurringAmount">Valor</FieldLabel>
                    <Input
                      id="recurringAmount"
                      type="text"
                      inputMode="decimal"
                      maxLength={24}
                      autoComplete="off"
                      placeholder="Ex: 1.200,00"
                      value={maskCurrencyBRL(field.value ?? "")}
                      onChange={(e) => field.onChange(unmaskCurrencyToDecimal(e.target.value))}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Field>
                <FieldLabel htmlFor="dueDay">Dia de vencimento</FieldLabel>
                <Input
                  id="dueDay"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={28}
                  placeholder="1 a 28"
                  {...register("dueDay")}
                />
                {errors.dueDay?.message && <FieldError errors={[errors.dueDay]} />}
              </Field>
            </div>

            <Controller
              name="categoryId"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="recurringCategory">Categoria de despesa</FieldLabel>
                  <SelectWithSearch
                    items={expenseCategories}
                    value={field.value ?? ""}
                    placeholder="Selecionar categoria"
                    searchPlaceholder="Buscar categoria..."
                    emptyMessage="Nenhuma categoria de despesa"
                    getValue={(category) => String(category.id)}
                    getLabel={(category) => category.name}
                    onChange={field.onChange}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {!isEdit && (
              <Controller
                name="accountId"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="recurringAccount">Conta de pagamento</FieldLabel>
                    <SelectWithSearch
                      items={accountsOptions}
                      value={field.value ?? ""}
                      placeholder="Selecionar conta"
                      searchPlaceholder="Buscar conta..."
                      emptyMessage="Nenhuma conta encontrada"
                      getValue={(account) => String(account.id)}
                      getLabel={(account) => `${account.bank.name} - ${account.description ?? ""}`}
                      onChange={field.onChange}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              {!isEdit && (
                <Field>
                  <FieldLabel htmlFor="startMonth">Mês inicial</FieldLabel>
                  <Input id="startMonth" type="month" {...register("startMonth")} />
                  {errors.startMonth?.message && <FieldError errors={[errors.startMonth]} />}
                </Field>
              )}

              <Field>
                <FieldLabel htmlFor="endMonth">Mês final (opcional)</FieldLabel>
                <Input id="endMonth" type="month" {...register("endMonth")} />
                {errors.endMonth?.message && <FieldError errors={[errors.endMonth]} />}
              </Field>
            </div>

            {isEdit && (
              <p className="text-xs text-muted-foreground">
                Valor e categoria valem só para os meses que ainda não foram gerados. Lançamentos já criados não mudam.
              </p>
            )}
          </FieldGroup>

          <DialogFooter>
            <DialogClose asChild>
              {!isSubmitting ? (
                <Button type="button" variant="outline" onClick={() => reset()}>
                  Cancelar
                </Button>
              ) : (
                ""
              )}
            </DialogClose>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? <Spinner /> : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
