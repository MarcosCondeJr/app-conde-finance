import type { UserStatus } from "./UserStatus";

export type UserResponse = {
  id: number;
  name: string;
  email: string;
  login: string;
  status: UserStatus;
  admin: boolean;
  createdAt: string;
  avatar?: string;
};
