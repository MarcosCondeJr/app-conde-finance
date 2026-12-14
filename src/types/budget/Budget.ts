export interface Budget {
  id: string;
  categoryId: string;
  categoryName: string;
  startMonth: string;
  amount: string | number | null;
}
