import { api } from "@/lib/api";
import type { Dashboard } from "@/types/dashboard/Dashboard";

export const DashboardService = {
  async getDashboard(month: string): Promise<Dashboard> {
    return api.get("/api/dashboard", { params: { month } }).then((res) => res.data);
  },
};
