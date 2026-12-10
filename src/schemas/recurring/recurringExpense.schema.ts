import { z } from "zod";

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

export const recurringExpenseSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(1, "A descrição é obrigatória")
      .max(200, "A descrição precisa conter no máximo 200 caracteres"),
    amount: z
      .string()
      .min(1, "O valor é obrigatório")
      .refine((value) => Number(value) > 0, "O valor deve ser maior que zero"),
    categoryId: z.string().min(1, "A categoria é obrigatória"),
    accountId: z.string(),
    dueDay: z
      .string()
      .min(1, "O dia de vencimento é obrigatório")
      .refine(
        (value) => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 28,
        "O dia de vencimento deve estar entre 1 e 28",
      ),
    startMonth: z.string(),
    endMonth: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.accountId) {
      ctx.addIssue({ code: "custom", path: ["accountId"], message: "A conta é obrigatória" });
    }
    if (!monthPattern.test(data.startMonth)) {
      ctx.addIssue({ code: "custom", path: ["startMonth"], message: "Informe o mês inicial" });
    }
    if (data.endMonth && !monthPattern.test(data.endMonth)) {
      ctx.addIssue({ code: "custom", path: ["endMonth"], message: "Mês final inválido" });
    }
    if (data.endMonth && data.startMonth && data.endMonth < data.startMonth) {
      ctx.addIssue({
        code: "custom",
        path: ["endMonth"],
        message: "O mês final não pode ser anterior ao inicial",
      });
    }
  });

export type RecurringExpenseFormValues = z.infer<typeof recurringExpenseSchema>;
