import AccountForm from "@/components/account/AccountForm";
import { AccountSummary } from "@/components/account/AccountSummary";
import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { ItemMenu } from "@/components/common/ItemMenu";
import { CreditCardSection } from "@/components/creditcard/CreditCardSection";
import { SavingsSection } from "@/components/savings/SavingsSection";
import { TransferSection } from "@/components/transfer/TransferSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAccount } from "@/hooks/useAccount";
import { useAccountDetail } from "@/hooks/useAccountDetail";
import { useBankOptions } from "@/hooks/useBankOptions";
import { PATHS } from "@/routes/paths";
import type { AccountRequest } from "@/types/account/AccountRequest";
import type { ApiError } from "@/types/api/ApiError";
import { applyErrors } from "@/utils/applyErrors";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const TABS = ["resumo", "cartoes", "transferencias"] as const;
type TabValue = (typeof TABS)[number];

function parseTab(value: string | null): TabValue {
  return TABS.find((tab) => tab === value) ?? "resumo";
}

export default function AccountDetailPage() {
  const { accountId = "" } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));

  const { account, isLoading } = useAccountDetail(accountId);
  const { updateAccount, removeAccount, createAccount } = useAccount();
  const { banksOptions } = useBankOptions();

  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-2xl bg-muted" />;
  }

  if (!account) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Conta não encontrada</h1>
        <Link to={PATHS.accounts} className="text-primary underline-offset-4 hover:underline">
          Voltar para contas
        </Link>
      </div>
    );
  }

  async function handleEdit(id: string, payload: Partial<AccountRequest>) {
    await updateAccount({ id, payload });
  }

  async function confirmDelete() {
    try {
      setIsDeleting(true);
      await removeAccount(accountId);
      toast.success("Conta excluída com sucesso!");
      navigate(PATHS.accounts);
    } catch (error) {
      applyErrors(error as ApiError);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link
        to={PATHS.accounts}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Contas
      </Link>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{account.bank.name}</h1>
          <p className="text-muted-foreground">{account.description || `Código ${account.bank.code}`}</p>
        </div>
        <ItemMenu
          onEdit={() => setOpenForm(true)}
          onDelete={() => setOpenDelete(true)}
          toggle={{ active: account.active }}
        />
      </div>

      <Tabs
        key={account.id}
        value={tab}
        onValueChange={(value) => setSearchParams({ tab: value })}
      >
        <TabsList>
          <TabsTrigger value="resumo">Resumo</TabsTrigger>
          <TabsTrigger value="cartoes">Cartões</TabsTrigger>
          <TabsTrigger value="transferencias">Transferências</TabsTrigger>
        </TabsList>

        <TabsContent value="resumo" className="space-y-6 pt-4">
          <AccountSummary account={account} />
          <SavingsSection accountId={String(account.id)} accountActive={account.active} />
        </TabsContent>

        <TabsContent value="cartoes" className="pt-4">
          <CreditCardSection accountId={String(account.id)} accountActive={account.active} />
        </TabsContent>

        <TabsContent value="transferencias" className="pt-4">
          <TransferSection accountId={String(account.id)} accountActive={account.active} />
        </TabsContent>
      </Tabs>

      <AccountForm
        open={openForm}
        onOpenChange={setOpenForm}
        account={account}
        onSave={async (payload) => {
          await createAccount(payload);
        }}
        onEdit={handleEdit}
        banksOptions={banksOptions}
      />

      <DeleteConfirmDialog
        open={openDelete}
        onOpenChange={setOpenDelete}
        onConfirm={confirmDelete}
        title="Excluir conta"
        itemName={account.description}
        isLoading={isDeleting}
      />
    </div>
  );
}
