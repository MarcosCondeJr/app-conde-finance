import { MoreHorizontalIcon, Pen, PowerIcon, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

type ItemMenuProps = {
  onEdit?: () => void;
  onDelete?: () => void;
  toggle?: { active: boolean; onToggle?: () => void };
};

export function ItemMenu({ onEdit, onDelete, toggle }: ItemMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8 shrink-0 rounded-full">
          <MoreHorizontalIcon />
          <span className="sr-only">Ações</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <Pen />
          Editar
        </DropdownMenuItem>
        {toggle && (
          <DropdownMenuItem onClick={toggle.onToggle}>
            <PowerIcon />
            {toggle.active ? "Desativar" : "Ativar"}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 />
          Excluir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
