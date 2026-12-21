import { useAuth } from "@/contexts/AuthContext";
import { UserService, type UserAction } from "@/services/user.service";
import type { UserListResponse } from "@/types/user/UserListResponse";
import type { UserStatus } from "@/types/user/UserStatus";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

const STATUSES: UserStatus[] = ["PENDING", "ACTIVE", "REJECTED", "BLOCKED"];

export function useUsers() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const pageParam = Number(searchParams.get("page") || "1");
  const page = Math.max(pageParam - 1, 0);
  const size = Number(searchParams.get("size") || 10);
  const statusParam = searchParams.get("status") as UserStatus | null;
  const status: UserStatus = statusParam && STATUSES.includes(statusParam) ? statusParam : "PENDING";

  const { data, isLoading } = useQuery<UserListResponse>({
    queryKey: ["get-users", status, page, size],
    queryFn: () => UserService.getUsers(status, page, size),
  });

  function setStatus(next: UserStatus) {
    setSearchParams((params) => {
      const updated = new URLSearchParams(params);
      updated.set("status", next);
      updated.set("page", "1");
      return updated;
    });
  }

  const changeStatus = useMutation({
    mutationFn: ({ id, action }: { id: number; action: UserAction }) =>
      UserService.changeStatus(id, action),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get-users"] }),
        queryClient.invalidateQueries({ queryKey: ["get-users-pending-count"] }),
      ]);
    },
  });

  return {
    users: data?.content ?? [],
    page: pageParam,
    totalPages: data?.page.totalPages ?? 0,
    totalElements: data?.page.totalElements ?? 0,
    isLoading,
    status,
    setStatus,
    changeStatus: changeStatus.mutateAsync,
  };
}

/** Contador de cadastros pendentes, só consultado quando o usuário é admin */
export function usePendingUsersCount() {
  const { user } = useAuth();

  const { data = 0 } = useQuery<number>({
    queryKey: ["get-users-pending-count"],
    queryFn: () => UserService.getPendingCount(),
    enabled: Boolean(user?.admin),
    refetchInterval: 60_000,
  });

  return data;
}
