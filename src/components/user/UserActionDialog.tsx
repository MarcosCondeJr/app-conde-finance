import type { UserAction } from "@/services/user.service";
import type { UserResponse } from "@/types/user/UserResponse";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";

const TEXTS: Record<UserAction, { title: string; description: string; confirm: string; destructive?: boolean }> = {
  approve: {
    title: "Aprovar cadastro",
    description: "A pessoa poderá entrar e usar o sistema.",
    confirm: "Aprovar",
  },
  reject: {
    title: "Recusar cadastro",
    description: "A pessoa não poderá entrar. Você pode aprovar depois, se mudar de ideia.",
    confirm: "Recusar",
    destructive: true,
  },
  block: {
    title: "Bloquear usuário",
    description: "O acesso é cortado na hora. Os dados dele continuam guardados.",
    confirm: "Bloquear",
    destructive: true,
  },
  reactivate: {
    title: "Reativar usuário",
    description: "A pessoa volta a ter acesso ao sistema.",
    confirm: "Reativar",
  },
};

type UserActionDialogProps = {
  user: UserResponse | null;
  action: UserAction | null;
  isLoading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function UserActionDialog({ user, action, isLoading, onOpenChange, onConfirm }: UserActionDialogProps) {
  const text = action ? TEXTS[action] : null;

  return (
    <AlertDialog open={Boolean(user && text)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{text?.title}</AlertDialogTitle>
          <AlertDialogDescription>
            <strong>{user?.name}</strong> ({user?.email})
            <br />
            {text?.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant={text?.destructive ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Salvando..." : text?.confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
