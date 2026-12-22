import type { PageInfo } from "../pagination/PageInfo";
import type { UserResponse } from "./UserResponse";

export interface UserListResponse {
  content: UserResponse[];
  page: PageInfo;
}
