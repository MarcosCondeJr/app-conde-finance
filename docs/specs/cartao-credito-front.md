# Spec: cartão de crédito com fatura no front

Status: **aprovada** em 05/12/2026. Branch: `feature/cartao-credito-front` (a partir de `develop`).
Contrato de origem: `conde-finance-api`, spec `docs/specs/cartao-credito-fatura.md` (com adendo de parcelamento) e
decisão `docs/decisions/0001-cartao-credito-com-fatura.md`.

## Objetivo

Adaptar o front ao cartão de crédito com fatura: cadastrar cartões, acompanhar faturas, pagar fatura e lançar
compras no crédito, com parcelas. A compra no crédito é uma despesa na data da compra. O saldo da conta só muda
quando a fatura é paga.

## Decisões

- **Cartões ficam dentro de Contas** (`/accounts`), não em página própria. Os cartões aparecem em uma seção
  separada da lista de contas, com as faturas de cada cartão.
- **Compra no crédito é despesa** na data da compra. Entra nos totais do dashboard como despesa, do mesmo jeito que
  as outras despesas.
- **`transactionType` continua sendo enviado** até a API remover o campo (decisão 0003). Quando isso acontecer, o
  campo sai do request, do tipo e do filtro na mesma entrega.

## Arquivos que mudam

- **Tipos (`src/types/`):** `creditCard/CreditCard.ts`, `creditCard/CreditCardRequest.ts`, `invoice/Invoice.ts`,
  `invoice/InvoiceDetail.ts`, `invoice/InvoicePayRequest.ts`. Em `transaction/Transaction.ts`, `account` passa a ser
  opcional e entram `creditCardId`, `invoiceId`, `installmentGroupId`, `installmentNumber` e `installmentCount`.
- **Serviços (`src/services/`):** `creditCard.service.ts` (CRUD e faturas do cartão) e `invoice.service.ts`
  (detalhe da fatura e pagamento).
- **Hooks (`src/hooks/`):** `useCreditCard.ts` e `useInvoice.ts` com TanStack Query. Pagar fatura e salvar
  lançamento invalidam também as contas, porque o saldo muda.
- **Contas (`src/pages/AccountPage.tsx`, `src/components/account/`):** seção de cartões, formulário de cartão,
  lista de faturas e tela ou diálogo de fatura com os lançamentos e o botão "Pagar fatura".
- **Lançamentos (`src/components/transaction/TransactionForm.tsx`):** com método CRÉDITO, mostra seleção de cartão e
  parcelas (1 a 24), e esconde a conta. Mostra o valor de cada parcela antes de salvar. Na edição de parcela, data
  e valor ficam desabilitados.
- **Validação (`src/schemas/transaction/transaction.schema.ts`):** `accountId` obrigatório só para débito e PIX;
  `creditCardId` obrigatório para crédito.
- **Lista (`src/components/transaction/TransactionList.tsx`):** lançamento de crédito mostra "Cartão · fatura · 2/5".
  Tratar `account` nulo.
- **Dashboard (`src/pages/DashboardPage.tsx`):** sem mudança de regra. Compra no crédito entra como despesa.
- **Conta (`src/components/account/AccountList.tsx` e formulário):** exclusão bloqueada quando há cartão vinculado;
  mostrar a mensagem da API.

## Contrato usado

- **Cartão:** `POST /api/credit-card` com `description`, `accountId`, `closingDay` e `dueDay` (1 a 28). A resposta
  traz `account` (objeto). `PATCH /api/credit-card/{id}` aceita campos parciais e `active`. `DELETE` remove sem
  lançamentos ou só inativa.
- **Faturas:** `GET /api/credit-card/{id}/invoices`, `GET /api/invoice/{id}` e `POST /api/invoice/{id}/pay` com
  `accountId`. `status` é `OPEN`, `CLOSED` ou `PAID`. `referenceMonth` vem como `AAAA-MM`.
- **Lançamento no crédito:** envia `creditCardId`, `installments` (padrão 1) e não envia `accountId`. Débito e PIX
  enviam `accountId` e não enviam `creditCardId`.

## Fluxo

1. Em Contas, criar um cartão, escolhendo a conta vinculada e os dias de fechamento e vencimento.
2. Lançar compra no crédito: escolher o cartão, o valor total e o número de parcelas. Cada parcela cai na fatura
   da sua data.
3. Ver as faturas do cartão. Abrir uma fatura para ver os lançamentos.
4. Pagar fatura fechada: escolher a conta de pagamento (padrão: a conta do cartão). O saldo da conta diminui.

## Riscos

- **Quebra de tela com `account` nulo:** lançamentos de crédito não têm conta. Tratar em todas as telas que leem
  `transaction.account`.
- **Edição de parcelas:** a API bloqueia alterar data e valor de parcela. O front desabilita esses campos, e a API
  continua sendo a fonte da regra.
- **Pagamento sem saldo:** a API recusa quando o saldo ficaria negativo. Mostrar a mensagem sem fechar o diálogo.
- **Cache desatualizado:** pagar fatura altera contas e faturas. Invalidar as duas consultas.
- **Dados antigos:** lançamentos de crédito existentes continuam com conta e saldo como estão. O front não deve
  recalcular nada para eles.

## Como será testado

- Rodar `npm run dev` com a API local e conferir manualmente: cadastrar cartão, lançar compra simples e parcelada,
  ver faturas, editar parcela (campos bloqueados), pagar fatura e conferir o saldo.
- Rodar `npx tsc -p tsconfig.app.json --noEmit` e `npm run lint`, sem regredir os erros que já existem.
- Testes automatizados ficam para a Fase 3, conforme a API.

## Fora de escopo

- Filtro de lançamentos por cartão ou fatura (a API ainda não tem).
- Remover `transactionType` (depende da API).
- Limite e cheque especial (decisão 0002, em observação).
- Página própria de cartões (descartada nesta spec).
