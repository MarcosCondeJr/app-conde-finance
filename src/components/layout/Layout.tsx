import {
  CalendarDays,
  LayoutDashboard,
  Laptop,
  Moon,
  Plus,
  Receipt,
  Repeat,
  Sun,
  Tags,
  Wallet,
} from "lucide-react";
import { TransactionForm } from "../transaction/TransactionForm";
import { useAccountOptions } from "@/hooks/useAccountOptions";
import { useCategoryOptions } from "@/hooks/useCategoryOptions";
import { useCreateTransaction } from "@/hooks/useCreateTransaction";
import { PATHS } from "../../routes/paths";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { NavUser } from "../NavUser";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const navItems = [
  { path: PATHS.home, label: "Dashboard", icon: LayoutDashboard },
  { path: PATHS.accounts, label: "Contas", icon: Wallet },
  { path: PATHS.categories, label: "Categorias", icon: Tags },
  { path: PATHS.transactions, label: "Transações", icon: Receipt },
  { path: PATHS.recurring, label: "Recorrentes", icon: Repeat },
  { path: PATHS.balance, label: "Balanço", icon: CalendarDays },
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) < 8) return;

      setChromeHidden(y > 80 && delta > 0);
      lastY = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function onLogout() {
    logout();
    navigate(PATHS.login, { replace: true });
  }

  const selectedTheme = mounted ? (theme ?? "system") : "system";
  const activeTheme = mounted ? (resolvedTheme ?? "light") : "light";

  const visibleItems = navItems;
  const half = Math.floor(visibleItems.length / 2);
  const isPathActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);
  const currentLabel =
    navItems.find((item) => isPathActive(item.path))?.label ?? "Dashboard";

  const [quickOpen, setQuickOpen] = useState(false);
  const createTransaction = useCreateTransaction();
  const { accountsOptions } = useAccountOptions();
  const { categoriesOptions } = useCategoryOptions();

  function renderDockItem(item: (typeof navItems)[number]) {
    const Icon = item.icon;
    const isActive = isPathActive(item.path);

    return (
      <Link
        key={item.path}
        to={item.path}
        aria-label={item.label}
        className={cn(
          "relative flex flex-col items-center gap-1 rounded-2xl px-2.5 py-2 text-[11px] transition-colors sm:flex-row sm:gap-2 sm:px-4 sm:text-sm",
          isActive
            ? "font-medium text-primary-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        {isActive && (
          <motion.span
            layoutId="dock-pill"
            className="absolute inset-0 rounded-2xl bg-primary shadow-md shadow-primary/30"
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          />
        )}
        <Icon className="relative z-10 h-5 w-5 sm:h-4 sm:w-4" />
        <span className="relative z-10 hidden truncate sm:inline">{item.label}</span>
      </Link>
    );
  }

  return (
    <div className="min-h-screen">
      <header
        className={cn(
          "sticky top-0 z-20 flex h-20 items-center justify-between gap-4 px-5 transition-transform duration-300 ease-out md:px-10",
          chromeHidden ? "-translate-y-full sm:translate-y-0" : "translate-y-0",
        )}
      >
        <div className="flex min-w-0 items-center gap-4">
          <img
            src={
              activeTheme === "dark"
                ? "/LOGO-CONDE-FINANCE-VIOLETA.png"
                : "ICON-CONDE-FINANCE.png"
            }
            alt="Conde Finance"
            className="h-9 w-auto shrink-0"
          />
          <span className="truncate font-display text-lg font-semibold tracking-tight">
            {currentLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Alterar tema"
                className="rounded-full"
              >
                {selectedTheme === "system" ? (
                  <Laptop className="text-primary" />
                ) : activeTheme === "dark" ? (
                  <Moon className="text-primary" />
                ) : (
                  <Sun className="text-primary" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup
                value={selectedTheme}
                onValueChange={(value) =>
                  setTheme(value as "light" | "dark" | "system")
                }
              >
                <DropdownMenuRadioItem value="light">
                  <Sun className="text-primary" />
                  Claro
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">
                  <Moon className="text-primary" />
                  Escuro
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system">
                  <Laptop className="text-primary" />
                  Sistema
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="sm:w-60">
            <NavUser user={user} logout={onLogout} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pb-36 pt-4 md:px-10">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      <nav
        className={cn(
          "fixed bottom-5 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1 rounded-3xl border border-border/60 bg-card/85 p-2 shadow-[0_20px_50px_-16px_rgba(90,60,180,0.45)] backdrop-blur-xl transition-transform duration-300 ease-out",
          chromeHidden ? "translate-y-40 sm:translate-y-0" : "translate-y-0",
        )}
      >
        {visibleItems.slice(0, half).map(renderDockItem)}

        <button
          type="button"
          onClick={() => setQuickOpen(true)}
          aria-label="Nova transação"
          className="mx-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/35 transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <Plus className="h-5 w-5" />
        </button>

        {visibleItems.slice(half).map(renderDockItem)}
      </nav>

      <TransactionForm
        open={quickOpen}
        onOpenChange={setQuickOpen}
        onSave={async (payload) => {
          await createTransaction(payload);
        }}
        onEdit={async () => undefined}
        accountsOptions={accountsOptions}
        categoriesOptions={categoriesOptions}
      />
    </div>
  );
}
