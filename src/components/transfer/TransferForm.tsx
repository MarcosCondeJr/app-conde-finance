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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { Account } from "@/types/account/Account";
import type { ApiError } from "@/types/api/ApiError";
import type { Savings } from "@/types/savings/Savings";
import type { TransferRequest } from "@/types/transfer/TransferRequest";
import { TransferType } from "@/types/transfer/TransferType";
import { applyErrors } from "@/utils/applyErrors";
import { formatCurrency, maskCurrencyBRL, unmaskCurrencyToDecimal } from "@/utils/masks";
import { transferSchema, type TransferFormValues } from "@/schemas/transfer/transfer.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

type TransferFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId: string;
  savings: Savings[];
  accountsOptions: Account[];
  onSave: (payload: TransferRequest) => Promise<unknown>;
};

function createEmptyValues(): TransferFormValues {
  return {
    transferType: TransferType.ACCOUNT_TO_SAVINGS,
    fromSavingsId: "",
    toSavingsId: "",
    toAccountId: "",
    transferDate: new Date().toISOString().slice(0, 10),
    amount: "",
    reason: "",
  };
}

function savingsLabel(savings: Savings) {
  const suffix = savings.active ? "" : " (inativa)";
  return `${savings.name} · ${formatCurrency(Number(savings.balance))}${suffix}`;
}

function accountLabel(account: Account) {
  return `${account.bank.name} - ${account.description ?? ""}`;
}

function buildPayload(data: TransferFormValues, accountId: string): TransferRequest {
  const common = {
    transferType: data.transferType,
    transferDate: data.transferDate,
    amount: data.amount,
    reason: data.reason || undefined,
  };

  if (data.transferType === TransferType.ACCOUNT_TO_SAVINGS) {
    return { ...common, toSavingsId: data.toSavingsId };
  }

  if (data.transferType === TransferType.SAVINGS_TO_ACCOUNT) {
    return { ...common, fromSavingsId: data.fromSavingsId };
  }

  if (data.transferType === TransferType.SAVINGS_TO_SAVINGS) {
    return { ...common, fromSavingsId: data.fromSavingsId, toSavingsId: data.toSavingsId };
  }

  return { ...common, fromAccountId: accountId, toAccountId: data.toAccountId };
}

export function TransferForm({
  open,
  onOpenChange,
  accountId,
  savings,
  accountsOptions,
  onSave,
}: TransferFormProps) {
  const {
    control,
    handleSubmit,
    register,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: createEmptyValues(),
    mode: "onSubmit",
  });

  const transferType = useWatch({ control, name: "transferType" });
  const fromSavingsId = useWatch({ control, name: "fromSavingsId" });

  const showFromSavings =
    transferType === TransferType.SAVINGS_TO_ACCOUNT || transferType === TransferType.SAVINGS_TO_SAVINGS;
  const showToSavings =
    transferType === TransferType.ACCOUNT_TO_SAVINGS || transferType === TransferType.SAVINGS_TO_SAVINGS;
  const showToAccount = transferType === TransferType.ACCOUNT_TO_ACCOUNT;

  const activeSavings = savings.filter((item) => item.active);
  const toSavingsOptions =
    transferType === TransferType.SAVINGS_TO_SAVINGS
      ? activeSavings.filter((item) => item.id !== fromSavingsId)
      : activeSavings;
  const destinationAccounts = accountsOptions.filter((account) => String(account.id) !== accountId);

  const onSubmit = async (data: TransferFormValues) => {
    try {
      await onSave(buildPayload(data, accountId));
      toast.success("Transferência registrada com sucesso!");
      onOpenChange(false);
      reset(createEmptyValues());
    } catch (err) {
      applyErrors(err as ApiError, setError);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova transferência</DialogTitle>
          <DialogDescription>
            Transferências não são receita nem despesa. Só mudam onde o dinheiro está.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Controller
              name="transferType"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="transferType">Tipo</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="transferType" className="w-full">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={TransferType.ACCOUNT_TO_SAVINGS}>Para a caixinha</SelectItem>
                      <SelectItem value={TransferType.SAVINGS_TO_ACCOUNT}>Da caixinha</SelectItem>
                      <SelectItem value={TransferType.SAVINGS_TO_SAVINGS}>Entre caixinhas</SelectItem>
                      <SelectItem value={TransferType.ACCOUNT_TO_ACCOUNT}>Para outra conta</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {showFromSavings && (
              <Controller
                name="fromSavingsId"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="fromSavingsId">Caixinha de origem</FieldLabel>
                    <SelectWithSearch
                      items={savings}
                      value={field.value ?? ""}
                      placeholder="Selecionar caixinha"
                      searchPlaceholder="Buscar caixinha..."
                      emptyMessage="Nenhuma caixinha nesta conta"
                      getValue={(item) => String(item.id)}
                      getLabel={savingsLabel}
                      onChange={field.onChange}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            {showToSavings && (
              <Controller
                name="toSavingsId"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="toSavingsId">Caixinha de destino</FieldLabel>
                    <SelectWithSearch
                      items={toSavingsOptions}
                      value={field.value ?? ""}
                      placeholder="Selecionar caixinha"
                      searchPlaceholder="Buscar caixinha..."
                      emptyMessage="Nenhuma caixinha ativa nesta conta"
                      getValue={(item) => String(item.id)}
                      getLabel={savingsLabel}
                      onChange={field.onChange}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            {showToAccount && (
              <Controller
                name="toAccountId"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="toAccountId">Conta de destino</FieldLabel>
                    <SelectWithSearch
                      items={destinationAccounts}
                      value={field.value ?? ""}
                      placeholder="Selecionar conta"
                      searchPlaceholder="Buscar conta..."
                      emptyMessage="Nenhuma conta encontrada"
                      getValue={(account) => String(account.id)}
                      getLabel={accountLabel}
                      onChange={field.onChange}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="transferDate">Data</FieldLabel>
                <Input id="transferDate" type="date" {...register("transferDate")} />
                {errors.transferDate?.message && <FieldError errors={[errors.transferDate]} />}
              </Field>

              <Controller
                name="amount"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="transferAmount">Valor</FieldLabel>
                    <Input
                      id="transferAmount"
                      type="text"
                      inputMode="decimal"
                      maxLength={24}
                      autoComplete="off"
                      placeholder="Ex: 200,00"
                      value={maskCurrencyBRL(field.value ?? "")}
                      onChange={(e) => field.onChange(unmaskCurrencyToDecimal(e.target.value))}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <Field>
              <FieldLabel htmlFor="transferReason">Motivo (opcional)</FieldLabel>
              <Input
                id="transferReason"
                placeholder="Ex: reserva de emergência"
                {...register("reason")}
              />
              {errors.reason?.message && <FieldError errors={[errors.reason]} />}
            </Field>
          </FieldGroup>

          <DialogFooter>
            <DialogClose asChild>
              {!isSubmitting ? (
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              ) : (
                ""
              )}
            </DialogClose>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? <Spinner /> : "Transferir"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
