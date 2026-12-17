import { categorySchema } from "@/schemas/category/category.schema";
import { budgetSchema } from "@/schemas/budget/budget.schema";
import type { ApiError } from "@/types/api/ApiError";
import type { CategoryFormProps } from "@/types/category/CategoryFormProps";
import { CategoryType } from "@/types/category/CategoryType";
import { applyErrors } from "@/utils/applyErrors";
import {
  maskCurrencyBRL,
  normalizeDecimalCurrency,
  unmaskCurrencyToDecimal,
} from "@/utils/masks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { z } from "zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Spinner } from "../ui/spinner";

const categoryFormSchema = categorySchema.extend({
  limit: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

const emptyValues: CategoryFormValues = {
  name: "",
  categoryType: CategoryType.REVENUE,
  limit: "",
};

export function CategoryForm({
  open,
  onOpenChange,
  category,
  currentLimit,
  onSave,
  onEdit,
  onSaveLimit,
}: CategoryFormProps) {
  const defaultValues = useMemo<CategoryFormValues>(
    () => ({
      name: category?.name ?? "",
      categoryType: category?.categoryType ?? CategoryType.REVENUE,
      limit: maskCurrencyBRL(normalizeDecimalCurrency(currentLimit)),
    }),
    [category, currentLimit],
  );

  const {
    handleSubmit,
    reset,
    setError,
    control,
    formState: { isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const categoryType = useWatch({ control, name: "categoryType" });
  const isExpense = categoryType === CategoryType.EXPENSE;

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = async (data: CategoryFormValues) => {
    const { limit = "", ...categoryData } = data;
    const decimalLimit = unmaskCurrencyToDecimal(limit);
    const limitCheck = budgetSchema.safeParse({ amount: decimalLimit });

    if (!limitCheck.success) {
      setError("limit", { message: limitCheck.error.issues[0].message });
      return;
    }

    try {
      const categoryId = category
        ? category.id
        : (await onSave(categoryData)).id;

      if (category) {
        await onEdit(category.id, categoryData);
      }

      const previousLimit = normalizeDecimalCurrency(currentLimit);

      if (
        categoryData.categoryType === CategoryType.EXPENSE &&
        (decimalLimit || null) !== (previousLimit || null)
      ) {
        await onSaveLimit(categoryId, decimalLimit || null);
      }

      toast.success(
        category ? "Categoria atualizada com sucesso!" : "Categoria cadastrada com sucesso!",
      );
      onOpenChange(false);

      if (!category) reset(emptyValues);
    } catch (err) {
      applyErrors(err as ApiError, setError);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);

    if (!nextOpen && !category) {
      reset(emptyValues);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar Categoria" : "Cadastrar Categoria"}
          </DialogTitle>
          <DialogDescription>
            {category
              ? "Atualizar informacoes da categoria"
              : "Crie uma nova categoria"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">Nome</FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Ex: Salario, Alimentacao"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="categoryType"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="categoryType">Tipo de categoria</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="categoryType"
                      aria-invalid={fieldState.invalid}
                      className="w-full"
                    >
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={CategoryType.REVENUE}>Receita</SelectItem>
                      <SelectItem value={CategoryType.EXPENSE}>Despesa</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {isExpense && (
              <Controller
                name="limit"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="limit">Limite mensal (opcional)</FieldLabel>
                    <Input
                      id="limit"
                      type="text"
                      inputMode="decimal"
                      maxLength={24}
                      autoComplete="off"
                      placeholder="Ex: 500,00"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(maskCurrencyBRL(e.target.value))
                      }
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                    <p className="text-xs text-muted-foreground">
                      Vale a partir do mês atual. Meses anteriores não mudam.
                    </p>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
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
