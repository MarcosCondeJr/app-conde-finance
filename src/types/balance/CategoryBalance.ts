export interface CategoryBalance {
  categoryId: string;
  name: string;
  categoryType: string;
  total: string | number;
  limit: string | number | null;
  remaining: string | number | null;
  percentUsed: string | number | null;
  overLimit: boolean;
}
