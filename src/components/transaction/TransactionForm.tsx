import { transactionSchema, type TransactionFormValues } from "@/schemas/transaction/transaction.schema";
import type { ApiError } from "@/types/api/ApiError";
import { PaymentMethod } from "@/types/transaction/PaymentMethod";
import type { TransactionFormProps } from "@/types/transaction/TransactionFormProps";
import type { TransactionRequest } from "@/types/transaction/TransactionRequest";
import { applyErrors } from "@/utils/applyErrors";
import { splitInstallments } from "@/utils/installments";
import {
  formatCurrency,
  maskCurrencyBRL,
  normalizeDecimalCurrency,
  unmaskCurrencyToDecimal,
} from "@/utils/masks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { SelectWithSearch } from "../common/SelectWithSearch";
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
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Spinner } from "../ui/spinner";

const INSTALLMENT_OPTIONS = Array.from({ length: 24 }, (_, index) => index + 1);

function buildCreatePayload(data: TransactionFormValues): TransactionRequest {
  const base = {
    categoryId: data.categoryId,
    transactionDate: data.transactionDate,
    description: data.description,
    paymentMethod: data.paymentMethod,
    amount: data.amount,
  };

  if (data.paymentMethod === PaymentMethod.CREDIT) {
    return {
      ...base,
      creditCardId: data.creditCardId,
      installments: Number(data.installments),
    };
  }

  return { ...base, accountId: data.accountId };
}

function buildEditPayload(
  data: TransactionFormValues,
  isInstallmentGroup: boolean,
): Partial<TransactionRequest> {
  const base: Partial<TransactionRequest> = {
    categoryId: data.categoryId,
    description: data.description,
    paymentMethod: data.paymentMethod,
  };

  if (!isInstallmentGroup) {
    base.transactionDate = data.transactionDate;
    base.amount = data.amount;
  }

  if (data.paymentMethod === PaymentMethod.CREDIT) return base;

  return { ...base, accountId: data.accountId };
}

export function TransactionForm({
  open,
  onOpenChange,
  transaction,
  onSave,
  onEdit,
  accountsOptions = [],
  categoriesOptions = [],
  creditCardsOptions = [],
}: TransactionFormProps) {
  const isEdit = !!transaction;
  const isInstallmentGroup = (transaction?.installmentCount ?? 0) > 1;

  const defaultValues = useMemo<TransactionFormValues>(
    () => ({
      accountId: transaction?.account?.id ? String(transaction.account.id) : "",
      creditCardId: transaction?.creditCardId ? String(transaction.creditCardId) : "",
      installments: transaction?.installmentCount
        ? String(transaction.installmentCount)
        : "1",
      categoryId: transaction?.category.id
        ? String(transaction.category.id)
        : "",
      transactionDate: transaction?.transactionDate?.slice(0, 10) ?? "",
      description: transaction?.description ?? "",
      paymentMethod: transaction?.paymentMethod ?? "",
      amount: normalizeDecimalCurrency(transaction?.amount),
    }),
    [transaction],
  );

  const {
    handleSubmit,
    reset,
    setError,
    register,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues,
    mode: "onSubmit",
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const paymentMethodValue = useWatch({ control, name: "paymentMethod" });
  const isCredit = paymentMethodValue === PaymentMethod.CREDIT;
  const installmentsValue = useWatch({ control, name: "installments" });
  const amountValue = useWatch({ control, name: "amount" });

  const installmentPreview =
    isCredit && !isEdit && Number(installmentsValue) > 1
      ? splitInstallments(amountValue, Number(installmentsValue))
      : null;

  const resetCreateForm = () => {
    reset({
      accountId: "",
      creditCardId: "",
      installments: "1",
      categoryId: "",
      transactionDate: "",
      description: "",
      paymentMethod: "",
      amount: "",
    });
  };

  const onSubmit = async (data: TransactionFormValues) => {
    try {
      if (transaction) {
        await onEdit(transaction.id, buildEditPayload(data, isInstallmentGroup));
        toast.success("Transacao atualizada com sucesso!");
        onOpenChange(false);
        return;
      }

      await onSave(buildCreatePayload(data));
      toast.success("Transacao cadastrada com sucesso!");
      onOpenChange(false);
      resetCreateForm();
    } catch (err) {
      applyErrors(err as ApiError, setError);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);

    if (!nextOpen && !transaction) {
      resetCreateForm();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Editar Transação" : "Cadastrar Transação"}
          </DialogTitle>
          <DialogDescription>
            {transaction
              ? "Atualizar informacoes da transação"
              : "Crie uma nova transação"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="paymentMethod"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="paymentMethod">
                    Método de pagamento
                  </FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="paymentMethod"
                      aria-invalid={fieldState.invalid}
                      className="w-full"
                    >
                      <SelectValue placeholder="Selecione o método" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PaymentMethod.PIX}>Pix</SelectItem>
                      <SelectItem value={PaymentMethod.DEBIT}>
                        Débito
                      </SelectItem>
                      <SelectItem value={PaymentMethod.CREDIT}>
                        Crédito
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {isCredit ? (
              <Controller
                name="creditCardId"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="creditCardId">Cartão</FieldLabel>

                    <SelectWithSearch
                      items={creditCardsOptions}
                      value={field.value ?? ""}
                      placeholder="Selecionar cartão"
                      searchPlaceholder="Buscar cartão..."
                      emptyMessage="Nenhum cartão encontrado"
                      getValue={(card) => String(card.id)}
                      getLabel={(card) => card.description}
                      onChange={field.onChange}
                      disable={isEdit}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ) : (
              <Controller
                name="accountId"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="accountId">Conta</FieldLabel>

                    <SelectWithSearch
                      items={accountsOptions}
                      value={field.value ?? ""}
                      placeholder="Selecionar conta"
                      searchPlaceholder="Buscar conta..."
                      emptyMessage="Nenhuma conta encontrada"
                      getValue={(account) => String(account.id)}
                      getLabel={(account) =>
                        account.bank.name + " - " + account.description
                      }
                      onChange={field.onChange}
                      disable={isEdit}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="categoryId"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="categoryId">Categoria</FieldLabel>
                  <SelectWithSearch
                    items={categoriesOptions}
                    value={field.value}
                    placeholder="Selecionar categoria"
                    searchPlaceholder="Buscar categoria..."
                    emptyMessage="Nenhuma categoria encontrada"
                    getValue={(category) => String(category.id)}
                    getLabel={(category) => category.name}
                    onChange={field.onChange}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="transactionDate"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="transactionDate">Data</FieldLabel>
                  <Input
                    {...field}
                    id="transactionDate"
                    type="date"
                    aria-invalid={fieldState.invalid}
                    disabled={isInstallmentGroup}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Field>
            <FieldLabel htmlFor="description">Descrição</FieldLabel>
            <Input
              {...register("description")}
              id="description"
              placeholder="Ex: Supermercado"
              required={false}
            />
            {errors.description?.message && (
              <FieldError errors={[errors.description]} />
            )}
          </Field>

          <div className={isCredit ? "grid grid-cols-2 gap-4" : "space-y-5"}>
            <Controller
              name="amount"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="amount">
                    {isCredit ? "Valor total" : "Valor"}
                  </FieldLabel>
                  <Input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    maxLength={24}
                    autoComplete="off"
                    placeholder="Ex: 200,00"
                    value={maskCurrencyBRL(field.value ?? "")}
                    onChange={(e) =>
                      field.onChange(unmaskCurrencyToDecimal(e.target.value))
                    }
                    onBlur={field.onBlur}
                    ref={field.ref}
                    disabled={isInstallmentGroup}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {isCredit && (
              <Controller
                name="installments"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="installments">Parcelas</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isEdit}
                    >
                      <SelectTrigger
                        id="installments"
                        aria-invalid={fieldState.invalid}
                        className="w-full"
                      >
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {INSTALLMENT_OPTIONS.map((count) => (
                          <SelectItem key={count} value={String(count)}>
                            {count === 1 ? "À vista (1x)" : `${count}x`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {installmentPreview && (
                      <p className="text-xs text-muted-foreground">
                        1ª parcela {formatCurrency(installmentPreview.firstCents / 100)} · demais{" "}
                        {formatCurrency(installmentPreview.restCents / 100)}
                      </p>
                    )}
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            )}
          </div>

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
