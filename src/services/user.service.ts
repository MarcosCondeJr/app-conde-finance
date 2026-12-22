import { api } from "@/lib/api";
import type { UserListResponse } from "@/types/user/UserListResponse";
import type { UserResponse } from "@/types/user/UserResponse";
import type { UserStatus } from "@/types/user/UserStatus";

export type UserAction = "approve" | "reject" | "block" | "reactivate";

export const UserService = {
  async getUsers(status: UserStatus | "", page: number, size: number): Promise<UserListResponse> {
    const params = new URLSearchParams();

    if (status) params.append("status", status);
    params.append("page", String(page));
    params.append("size", String(size));
    params.append("sort", "createdAt,desc");

    return api.get(`/api/admin/users?${params.toString()}`).then((res) => res.data);
  },

  async getPendingCount(): Promise<number> {
    return api
      .get<{ count: number }>("/api/admin/users/pending-count")
      .then((res) => res.data.count);
  },

  async changeStatus(id: number, action: UserAction): Promise<UserResponse> {
    return api.patch(`/api/admin/users/${id}/${action}`).then((res) => res.data);
  },
};
