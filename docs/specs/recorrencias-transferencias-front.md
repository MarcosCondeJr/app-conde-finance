# Spec: caixinha, transferências e despesas recorrentes no front

Status: **aprovada** pelo dono do projeto em 10/12/2026. Branch: `feature/recorrencias-transferencias-front` (a partir de `develop`).
Contrato de origem: `conde-finance-api`, spec `docs/specs/recorrencias-e-transferencias.md`, branch `feature/recorrencias-transferencias`.
Dependência: o front só funciona com a API dessa branch rodando, porque ela ainda não está na `develop` da API.

## Objetivo

Mostrar a caixinha de cada conta, permitir transferências entre conta e caixinha e entre contas, e cadastrar despesas
que se repetem todo mês, com geração, pular e reabrir meses.

## Decisões

- **Caixinha** aparece no card da conta, separada do saldo de transações.
- **Transferências** ficam em Contas: botão "Transferir" e uma lista do mês atual, com exclusão. Transferência não se edita.
- **Recorrências** têm página própria, `/recurring`, com item "Recorrentes" no dock. O formulário só lista categorias de despesa.
- **Geração** é sob demanda, pelo botão "Gerar mês" (decisão em aberto 1 da spec da API, recomendação adotada).
- **Recorrência não aceita cartão.** O campo é conta.

## Arquivos

- **Tipos:** `types/account/Account.ts` ganha `savingsBalance`. Novos: `types/transfer/*`, `types/recurring/*`.
- **Serviços e hooks:** `services/transfer.service.ts`, `services/recurringExpense.service.ts`, `hooks/useTransfer.ts`, `hooks/useRecurringExpense.ts`.
- **Contas:** `components/account/AccountList.tsx` mostra a caixinha. `pages/AccountPage.tsx` ganha o botão e a seção de transferências.
- **Transferências:** `components/transfer/TransferForm.tsx`, `components/transfer/TransferList.tsx`.
- **Recorrências:** `pages/RecurringExpensePage.tsx`, `components/recurring/*` (lista, formulário, histórico de meses).
- **Rotas:** `routes/paths.ts`, `routes/Router.tsx`, `components/layout/Layout.tsx`.

## Regras no front

- Transferência: tipo define os campos. Conta → caixinha e caixinha → conta usam uma conta. Conta → conta usa origem e destino diferentes.
- Data da transferência não pode ser futura.
- Recorrência: valor maior que zero, dia de vencimento de 1 a 28, mês inicial obrigatório, mês final opcional.
- Editar recorrência: valor só vale para meses ainda não gerados (aviso no formulário).
- Mês de geração: não pode ser futuro. O front bloqueia, e a API recusa de qualquer forma.
- Excluir recorrência: se já gerou lançamentos, a API só desativa. O front mostra essa mensagem.

## Como será testado

- `npx tsc -p tsconfig.app.json --noEmit` e `npm run lint`, sem regredir os erros que já existem.
- Teste manual com a API da branch `feature/recorrencias-transferencias`, em cópia do banco: transferências nos três tipos,
  saldo negativo recusado, excluir transferência, gerar mês duas vezes (idempotente), pular e reabrir mês.

## Fora de escopo

- Caixinhas com nome, rendimento, metas e balanço mensal (fases seguintes).
- Geração automática no dia do vencimento.
