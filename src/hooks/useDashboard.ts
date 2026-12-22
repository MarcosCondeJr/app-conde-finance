import { DashboardService } from "@/services/dashboard.service";
import type { Dashboard } from "@/types/dashboard/Dashboard";
import { useQuery } from "@tanstack/react-query";

export function useDashboard(month: string) {
  const { data, isLoading } = useQuery<Dashboard>({
    queryKey: ["get-dashboard", month],
    queryFn: () => DashboardService.getDashboard(month),
  });

  return { dashboard: data, isLoading };
}
