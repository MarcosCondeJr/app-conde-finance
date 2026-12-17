import { z } from "zod";

export const savingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "O nome da caixinha é obrigatório")
    .max(100, "O nome precisa conter no máximo 100 caracteres"),
});

export type SavingsFormValues = z.infer<typeof savingsSchema>;
