export const InvoiceStatus = {
  OPEN: "OPEN",
  CLOSED: "CLOSED",
  PAID: "PAID",
} as const;

export type InvoiceStatus = typeof InvoiceStatus[keyof typeof InvoiceStatus];
