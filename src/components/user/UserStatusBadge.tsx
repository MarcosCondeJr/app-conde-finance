import type { UserStatus } from "@/types/user/UserStatus";
import { Badge } from "../ui/badge";

const STYLES: Record<UserStatus, { label: string; className: string }> = {
  PENDING: { label: "Pendente", className: "border-amber-300 bg-amber-100 text-amber-700" },
  ACTIVE: { label: "Ativo", className: "border-green-300 bg-green-100 text-green-700" },
  REJECTED: { label: "Recusado", className: "border-zinc-300 bg-zinc-100 text-zinc-600" },
  BLOCKED: { label: "Bloqueado", className: "border-red-300 bg-red-100 text-red-700" },
};

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const style = STYLES[status];
  return <Badge className={`border ${style.className}`}>{style.label}</Badge>;
}
