import type { UserAction } from "@/services/user.service";
import type { UserResponse } from "@/types/user/UserResponse";
import type { UserStatus } from "@/types/user/UserStatus";
import { maskCPF } from "@/utils/masks";
import { format } from "date-fns";
import { Ban, Check, RotateCcw, UserRound, Users, X } from "lucide-react";
import { EmptyState } from "../common/EmptyState";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { UserStatusBadge } from "./UserStatusBadge";

const ACTIONS: Record<UserStatus, { action: UserAction; label: string; icon: typeof Check; destructive?: boolean }[]> = {
  PENDING: [
    { action: "approve", label: "Aprovar", icon: Check },
    { action: "reject", label: "Recusar", icon: X, destructive: true },
  ],
  REJECTED: [{ action: "approve", label: "Aprovar", icon: Check }],
  ACTIVE: [{ action: "block", label: "Bloquear", icon: Ban, destructive: true }],
  BLOCKED: [{ action: "reactivate", label: "Reativar", icon: RotateCcw }],
};

const EMPTY_TEXT: Record<UserStatus, string> = {
  PENDING: "Nenhum cadastro aguardando aprovação.",
  ACTIVE: "Nenhum usuário ativo.",
  REJECTED: "Nenhum cadastro recusado.",
  BLOCKED: "Nenhum usuário bloqueado.",
};

type UserListProps = {
  data: UserResponse[];
  isLoading: boolean;
  status: UserStatus;
  currentUserId?: number;
  onAction: (user: UserResponse, action: UserAction) => void;
};

export function UserList({ data, isLoading, status, currentUserId, onAction }: UserListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return <EmptyState icon={Users} title={EMPTY_TEXT[status]} />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((user) => {
        const actions = user.id === currentUserId ? [] : ACTIONS[user.status];

        return (
          <article
            key={user.id}
            className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UserRound className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {user.name}
                    {user.admin && <span className="ml-1 text-xs text-muted-foreground">(admin)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <UserStatusBadge status={user.status} />
            </div>

            <div className="text-xs text-muted-foreground">
              <p>CPF: {maskCPF(user.login)}</p>
              {user.createdAt && <p>Cadastro: {format(new Date(user.createdAt), "dd/MM/yyyy HH:mm")}</p>}
            </div>

            {actions.length > 0 && (
              <div className="mt-auto flex gap-2">
                {actions.map(({ action, label, icon: Icon, destructive }) => (
                  <Button
                    key={action}
                    size="sm"
                    variant={destructive ? "outline" : "default"}
                    className={destructive ? "flex-1 text-destructive" : "flex-1"}
                    onClick={() => onAction(user, action)}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Button>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
