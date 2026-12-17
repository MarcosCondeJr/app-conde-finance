import { TransferType } from "@/types/transfer/TransferType";
import { z } from "zod";

const today = () => new Date().toISOString().slice(0, 10);

export const transferSchema = z
  .object({
    transferType: z.string().min(1, "O tipo de transferência é obrigatório"),
    fromSavingsId: z.string(),
    toSavingsId: z.string(),
    toAccountId: z.string(),
    transferDate: z
      .string()
      .min(1, "A data é obrigatória")
      .refine((value) => value <= today(), "A data não pode ser futura"),
    amount: z
      .string()
      .min(1, "O valor é obrigatório")
      .refine((value) => Number(value) > 0, "O valor deve ser maior que zero"),
    reason: z.string().max(200, "O motivo precisa conter no máximo 200 caracteres"),
  })
  .superRefine((data, ctx) => {
    const requireField = (
      path: "fromSavingsId" | "toSavingsId" | "toAccountId",
      message: string,
    ) => {
      if (!data[path]) ctx.addIssue({ code: "custom", path: [path], message });
    };

    switch (data.transferType) {
      case TransferType.ACCOUNT_TO_SAVINGS:
        requireField("toSavingsId", "A caixinha de destino é obrigatória");
        break;
      case TransferType.SAVINGS_TO_ACCOUNT:
        requireField("fromSavingsId", "A caixinha de origem é obrigatória");
        break;
      case TransferType.SAVINGS_TO_SAVINGS:
        requireField("fromSavingsId", "A caixinha de origem é obrigatória");
        requireField("toSavingsId", "A caixinha de destino é obrigatória");
        if (data.fromSavingsId && data.fromSavingsId === data.toSavingsId) {
          ctx.addIssue({
            code: "custom",
            path: ["toSavingsId"],
            message: "A caixinha de destino deve ser diferente da origem",
          });
        }
        break;
      case TransferType.ACCOUNT_TO_ACCOUNT:
        requireField("toAccountId", "A conta de destino é obrigatória");
        break;
    }
  });

export type TransferFormValues = z.infer<typeof transferSchema>;
