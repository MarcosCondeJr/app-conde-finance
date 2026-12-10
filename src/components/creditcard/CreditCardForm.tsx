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
import { creditCardSchema, type CreditCardFormValues } from "@/schemas/creditcard/creditCard.schema";
import type { Account } from "@/types/account/Account";
import type { ApiError } from "@/types/api/ApiError";
import type { CreditCard } from "@/types/creditCard/CreditCard";
import type {
  CreditCardRequest,
  CreditCardUpdateRequest,
} from "@/types/creditCard/CreditCardRequest";
import { applyErrors } from "@/utils/applyErrors";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

type CreditCardFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card?: CreditCard;
  accountsOptions: Account[];
  onSave: (payload: CreditCardRequest) => Promise<unknown>;
  onEdit: (id: string, payload: CreditCardUpdateRequest) => Promise<unknown>;
};

export function CreditCardForm({
  open,
  onOpenChange,
  card,
  accountsOptions,
  onSave,
  onEdit,
}: CreditCardFormProps) {
  const defaultValues = useMemo<CreditCardFormValues>(
    () => ({
      description: card?.description ?? "",
      accountId: card?.account?.id ? String(card.account.id) : "",
      closingDay: card ? String(card.closingDay) : "",
      dueDay: card ? String(card.dueDay) : "",
    }),
    [card],
  );

  const {
    handleSubmit,
    reset,
    setError,
    register,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreditCardFormValues>({
    resolver: zodResolver(creditCardSchema),
    defaultValues,
    mode: "onSubmit",
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = async (data: CreditCardFormValues) => {
    const payload: CreditCardRequest = {
      description: data.description,
      accountId: data.accountId,
      closingDay: Number(data.closingDay),
      dueDay: Number(data.dueDay),
    };

    try {
      if (card) {
        await onEdit(card.id, payload);
        toast.success("Cartão atualizado com sucesso!");
      } else {
        await onSave(payload);
        toast.success("Cartão cadastrado com sucesso!");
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
          <DialogTitle>{card ? "Editar cartão" : "Cadastrar cartão"}</DialogTitle>
          <DialogDescription>
            {card
              ? "Atualizar informações do cartão"
              : "Vincule o cartão a uma conta para pagar as faturas"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="creditCardDescription">Descrição</FieldLabel>
              <Input
                {...register("description")}
                id="creditCardDescription"
                placeholder="Ex: Cartão Nubank"
              />
              {errors.description?.message && (
                <FieldError errors={[errors.description]} />
              )}
            </Field>

            <Controller
              name="accountId"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="creditCardAccount">Conta vinculada</FieldLabel>
                  <SelectWithSearch
                    items={accountsOptions}
                    value={field.value}
                    placeholder="Selecionar conta"
                    searchPlaceholder="Buscar conta..."
                    emptyMessage="Nenhuma conta encontrada"
                    getValue={(account) => String(account.id)}
                    getLabel={(account) =>
                      `${account.bank.name} - ${account.description ?? ""}`
                    }
                    onChange={field.onChange}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="closingDay">Dia de fechamento</FieldLabel>
                <Input
                  {...register("closingDay")}
                  id="closingDay"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={28}
                  placeholder="1 a 28"
                />
                {errors.closingDay?.message && (
                  <FieldError errors={[errors.closingDay]} />
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="dueDay">Dia de vencimento</FieldLabel>
                <Input
                  {...register("dueDay")}
                  id="dueDay"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={28}
                  placeholder="1 a 28"
                />
                {errors.dueDay?.message && (
                  <FieldError errors={[errors.dueDay]} />
                )}
              </Field>
            </div>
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
