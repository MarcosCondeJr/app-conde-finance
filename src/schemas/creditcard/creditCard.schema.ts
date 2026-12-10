import { z } from "zod";

const dayOfMonth = (label: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) => {
        const number = Number(value);
        return Number.isInteger(number) && number >= 1 && number <= 28;
      },
      `O dia de ${label} deve estar entre 1 e 28`,
    );

export const creditCardSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "A descrição é obrigatória")
    .max(100, "A descrição precisa conter no máximo 100 caracteres"),
  accountId: z.string().trim().min(1, "A conta é obrigatória"),
  closingDay: dayOfMonth("fechamento"),
  dueDay: dayOfMonth("vencimento"),
});

export type CreditCardFormValues = z.infer<typeof creditCardSchema>;
