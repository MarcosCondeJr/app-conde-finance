import { PaymentMethod } from "@/types/transaction/PaymentMethod";
import { z } from "zod";

export const transactionSchema = z
  .object({
    accountId: z.string().optional(),
    creditCardId: z.string().optional(),
    installments: z.string().optional(),
    categoryId: z.string().trim().min(1, "A categoria é obrigatória"),
    transactionDate: z.string().trim().min(1, "A data da transação é obrigatória"),
    paymentMethod: z.string().trim().min(1, "O método de pagamento é obrigatório"),
    description: z.string(),
    amount: z.string().trim().min(1, "O valor é obrigatório"),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === PaymentMethod.CREDIT) {
      if (!data.creditCardId) {
        ctx.addIssue({
          code: "custom",
          path: ["creditCardId"],
          message: "O cartão é obrigatório",
        });
      }

      const installments = Number(data.installments ?? "");
      if (!Number.isInteger(installments) || installments < 1 || installments > 24) {
        ctx.addIssue({
          code: "custom",
          path: ["installments"],
          message: "O número de parcelas deve estar entre 1 e 24",
        });
      }
      return;
    }

    if (!data.accountId) {
      ctx.addIssue({
        code: "custom",
        path: ["accountId"],
        message: "A conta é obrigatória",
      });
    }
  });

export type TransactionFormValues = z.infer<typeof transactionSchema>;
