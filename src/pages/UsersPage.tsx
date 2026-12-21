import { Pagination } from "@/components/common/Pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserActionDialog } from "@/components/user/UserActionDialog";
import { UserList } from "@/components/user/UserList";
import { useAuth } from "@/contexts/AuthContext";
import { usePendingUsersCount, useUsers } from "@/hooks/useUsers";
import type { UserAction } from "@/services/user.service";
import type { ApiError } from "@/types/api/ApiError";
import type { UserResponse } from "@/types/user/UserResponse";
import type { UserStatus } from "@/types/user/UserStatus";
import { applyErrors } from "@/utils/applyErrors";
import { useState } from "react";
import { toast } from "sonner";

const SUCCESS: Record<UserAction, string> = {
  approve: "Cadastro aprovado.",
  reject: "Cadastro recusado.",
  block: "Usuário bloqueado.",
  reactivate: "Usuário reativado.",
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const { users, isLoading, status, setStatus, changeStatus, page, totalPages, totalElements } = useUsers();
  const pendingCount = usePendingUsersCount();

  const [target, setTarget] = useState<UserResponse | null>(null);
  const [action, setAction] = useState<UserAction | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function closeDialog() {
    setTarget(null);
    setAction(null);
  }

  async function confirmAction() {
    if (!target || !action) return;

    try {
      setIsSaving(true);
      await changeStatus({ id: target.id, action });
      toast.success(SUCCESS[action]);
      closeDialog();
    } catch (error) {
      applyErrors(error as ApiError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Usuários</h1>
        <p className="text-muted-foreground">Aprove novos cadastros e controle quem tem acesso</p>
      </div>

      <Tabs value={status} onValueChange={(value) => setStatus(value as UserStatus)}>
        <TabsList>
          <TabsTrigger value="PENDING">
            Pendentes{pendingCount > 0 && ` (${pendingCount})`}
          </TabsTrigger>
          <TabsTrigger value="ACTIVE">Ativos</TabsTrigger>
          <TabsTrigger value="REJECTED">Recusados</TabsTrigger>
          <TabsTrigger value="BLOCKED">Bloqueados</TabsTrigger>
        </TabsList>
      </Tabs>

      <UserList
        data={users}
        isLoading={isLoading}
        status={status}
        currentUserId={currentUser?.id}
        onAction={(user, nextAction) => {
          setTarget(user);
          setAction(nextAction);
        }}
      />

      {users.length > 0 && (
        <Pagination page={page} totalPages={totalPages} totalElements={totalElements} />
      )}

      <UserActionDialog
        user={target}
        action={action}
        isLoading={isSaving}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
        onConfirm={confirmAction}
      />
    </div>
  );
}
