import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export function currentMonth() {
  return format(new Date(), "yyyy-MM");
}

export function formatMonthLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return format(new Date(year, monthNumber - 1, 1), "MMMM 'de' yyyy", { locale: ptBR });
}
