import { AccountService } from "@/services/account.service";
import type { AccountFilters } from "@/types/account/AccountFilters";
import { useQuery } from "@tanstack/react-query";

const allAccountsFilters: AccountFilters = {
  bankId: "",
  description: "",
  active: "",
  page: 0,
  size: 100,
  sort: "id",
  direction: "asc",
};

export function useAccountDetail(accountId: string) {
  const { data, isLoading } = useQuery({
    queryKey: ["get-accounts", "detail"],
    queryFn: () => AccountService.getAccounts(allAccountsFilters),
  });

  const account = data?.content.find((item) => String(item.id) === accountId);

  return { account, isLoading };
}
