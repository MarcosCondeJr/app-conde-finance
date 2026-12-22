import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BalanceScope } from "@/types/dashboard/Dashboard";

const SCOPE_OPTIONS: { value: BalanceScope; label: string }[] = [
  { value: "all", label: "Tudo" },
  { value: "accounts", label: "Só contas" },
  { value: "savings", label: "Só caixinhas" },
];

interface BalanceScopeFilterProps {
  value: BalanceScope;
  onChange: (scope: BalanceScope) => void;
}

export function BalanceScopeFilter({ value, onChange }: BalanceScopeFilterProps) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as BalanceScope)}>
      <TabsList aria-label="Filtro de saldo">
        {SCOPE_OPTIONS.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
