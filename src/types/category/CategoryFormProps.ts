import type { Category } from "./Category";
import type { CategoryRequest } from "./CategoryRequest";

export interface CategoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category;
  currentLimit?: string | number | null;
  onSave: (payload: CategoryRequest) => Promise<Category>;
  onEdit: (id: string, payload: CategoryRequest) => Promise<unknown>;
  onSaveLimit: (categoryId: string, amount: string | null) => Promise<unknown>;
}
