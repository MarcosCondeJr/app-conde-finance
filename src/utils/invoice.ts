import { InvoiceStatus } from "@/types/invoice/InvoiceStatus";

export function formatReferenceMonth(referenceMonth: string) {
  const [year, month] = referenceMonth.split("-");
  return `${month}/${year}`;
}

export function formatIsoDate(isoDate: string) {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export function invoiceStatusLabel(status: string) {
  switch (status) {
    case InvoiceStatus.OPEN:
      return "Aberta";
    case InvoiceStatus.CLOSED:
      return "Fechada";
    case InvoiceStatus.PAID:
      return "Paga";
    default:
      return status;
  }
}
