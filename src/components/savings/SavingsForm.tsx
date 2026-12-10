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
import type { ApiError } from "@/types/api/ApiError";
import type { Savings } from "@/types/savings/Savings";
import type { SavingsUpdateRequest } from "@/types/savings/SavingsRequest";
import { applyErrors } from "@/utils/applyErrors";
import { savingsSchema, type SavingsFormValues } from "@/schemas/savings/savings.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type SavingsFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savings?: Savings;
  onCreate: (name: string) => Promise<unknown>;
  onRename: (id: string, payload: SavingsUpdateRequest) => Promise<unknown>;
};

export function SavingsForm({ open, onOpenChange, savings, onCreate, onRename }: SavingsFormProps) {
  const defaultValues: SavingsFormValues = { name: savings?.name ?? "" };

  const {
    handleSubmit,
    register,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SavingsFormValues>({
    resolver: zodResolver(savingsSchema),
    defaultValues,
    mode: "onSubmit",
  });

  useEffect(() => {
    reset({ name: savings?.name ?? "" });
  }, [savings, reset]);

  const onSubmit = async (data: SavingsFormValues) => {
    try {
      if (savings) {
        await onRename(savings.id, { name: data.name });
        toast.success("Caixinha renomeada com sucesso!");
      } else {
        await onCreate(data.name);
        toast.success("Caixinha criada com sucesso!");
      }
      onOpenChange(false);
    } catch (err) {
      applyErrors(err as ApiError, setError);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{savings ? "Renomear caixinha" : "Nova caixinha"}</DialogTitle>
          <DialogDescription>
            {savings
              ? "Escolha outro nome para esta caixinha"
              : "Crie uma caixinha para separar o dinheiro desta conta"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="savingsName">Nome</FieldLabel>
              <Input
                {...register("name")}
                id="savingsName"
                placeholder="Ex: Reserva de emergência"
              />
              {errors.name?.message && <FieldError errors={[errors.name]} />}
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
              {isSubmitting ? <Spinner /> : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
