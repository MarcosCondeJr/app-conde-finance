import { z } from "zod";

export const budgetSchema = z.object({
  amount: z
    .string()
    .refine((value) => value === "" || Number(value) >= 0, "O limite não pode ser negativo"),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;
