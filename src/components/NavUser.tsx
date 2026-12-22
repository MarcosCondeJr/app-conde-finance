import {
    EllipsisVertical,
    LogOutIcon,
    UserCircle,
    Users
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { PATHS } from "@/routes/paths"
import { usePendingUsersCount } from "@/hooks/useUsers"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { UserResponse } from "@/types/user/UserResponse"
import ProfileModal from "./auth/ProfileModal"
import { useState } from "react"

export function NavUser({ user, logout }: {
  user: UserResponse | null
  logout: () => void
}) {

  const [openModalProfile, setOpenModalProfile] = useState(false);
  const navigate = useNavigate();
  const pendingCount = usePendingUsersCount();
  const showPending = Boolean(user?.admin) && pendingCount > 0;

  if(!user){
    return;
  }

  return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
                type="button"
                className="
                    flex items-center gap-2 rounded-lg px-1.5 py-2 text-left text-sm sm:w-full sm:px-4
                    outline-none transition-colors
                    data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground
                    hover:bg-sidebar-accent hover:text-sidebar-accent-foreground
                "
            >
              <div className="relative">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src="https://github.com/shadcn.png" alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                  {user.name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {showPending && (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background"
                    aria-label="Cadastros aguardando aprovação"
                  />
                )}
              </div>
              <div className="hidden min-w-0 flex-1 text-left text-sm leading-tight sm:grid">
                <span className="truncate font-medium">{user.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {user.email}
                </span>
              </div>
              <EllipsisVertical size={20} className="hidden sm:block" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="min-w-56 rounded-lg p-1"
            align="end"
            side="bottom"
            sideOffset={8}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src="https://github.com/shadcn.png" alt={user.name} />
                  <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setOpenModalProfile(true)}>
                <UserCircle />
                Perfil
              </DropdownMenuItem>
              {user.admin && (
                <DropdownMenuItem onClick={() => navigate(PATHS.users)}>
                  <Users />
                  Usuários
                  {pendingCount > 0 && (
                    <span className="ml-auto rounded-full bg-destructive px-1.5 text-xs font-medium text-white">
                      {pendingCount}
                    </span>
                  )}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={logout}>
              <LogOutIcon />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>

          <ProfileModal user={user} open={openModalProfile} onClose={() => setOpenModalProfile(false)}/>
        </DropdownMenu>
  )
}
