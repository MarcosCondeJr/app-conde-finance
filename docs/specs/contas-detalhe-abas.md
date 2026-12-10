# Spec: detalhe da conta com abas (cartões e transferências)

Status: **aprovada** pelo dono do projeto em 10/12/2026. Implementada, aguardando teste manual.
Branch: `feature/conta-detalhe-abas-front`. Saiu do estado atual da `feature/recorrencias-transferencias-front` (não da `develop`), porque reaproveita a seção e o formulário de transferências que ainda não foram commitados.
Depende de: nada novo na API. Usa os endpoints que já existem.

## Objetivo

Mover os cartões de crédito e as transferências para dentro de uma tela de detalhe de cada conta, com abas.
Dentro da conta, ela já vem preenchida: o usuário não escolhe a conta nos formulários.

## Decisões propostas

- **Rota nova:** `/accounts/:accountId`, dentro do Layout protegido. A página `/accounts` fica só com a lista de contas.
- **Entrada:** clicar no card da conta abre o detalhe. O menu de três pontos do card continua separado (editar, excluir, ativar).
- **Abas:**
  - **Resumo:** banco, descrição, saldo, caixinha e status (ativa/inativa). Botão editar conta.
  - **Cartões:** cartões vinculados a esta conta, com as ações atuais (cadastrar, editar, excluir, faturas).
  - **Transferências:** transferências do mês atual que envolvem esta conta, com botão "Transferir" e exclusão.
- **Aba ativa na URL:** `?tab=resumo|cartoes|transferencias`, para o botão voltar do navegador funcionar e para o link ser recarregável.
- **Cartão criado dentro da conta:** o campo "Conta vinculada" some. A conta é a da tela.
- **Transferência criada dentro da conta:** a origem é esta conta. O tipo vira:
  - "Para a caixinha" (conta → caixinha)
  - "Da caixinha" (caixinha → conta)
  - "Para outra conta" (conta → conta), que mostra só o campo de conta de destino.
  Os campos de origem somem, porque a origem já é esta conta.
- **Pagamento de fatura:** a conta de pagamento vem pré-preenchida com a conta do cartão. O seletor continua visível, para o caso de pagar com outra conta.
- **Página `/accounts`:** sai daqui a seção "Cartões de crédito" e a seção "Transferências". Sobra a lista de contas, com filtros e paginação.

## Arquivos

- **Rotas:** `routes/paths.ts` (ganha função ou padrão para `/accounts/:accountId`), `routes/Router.tsx` (rota nova).
- **Página:** `pages/AccountDetailPage.tsx` (novo). Lê o `accountId` da URL e busca a conta.
- **Componentes da conta:** `components/account/AccountDetail*.tsx` (cabeçalho, abas, aba de resumo).
- **Cartões:** `components/creditcard/CreditCardSection.tsx` recebe `accountId` e filtra os cartões. `CreditCardForm.tsx` aceita `lockedAccountId` e esconde o campo de conta quando ele vem preenchido.
- **Transferências:** `components/transfer/TransferSection.tsx` recebe `accountId` e filtra. `TransferForm.tsx` aceita `lockedAccountId` e troca os tipos e campos como descrito acima.
- **Lista de contas:** `components/account/AccountList.tsx` deixa o card clicável (navega para o detalhe). `pages/AccountPage.tsx` perde as seções de cartões e transferências.
- **Pagamento de fatura:** `components/creditcard/InvoiceDetailDialog.tsx` recebe a conta padrão vinda do cartão.

## Dados e filtros (sem mudança na API)

- Cartões: `GET /api/credit-card` não tem filtro por conta. O front filtra por `card.account.id`.
- Transferências: `GET /api/transfer?startDate&endDate` não tem filtro por conta. O front filtra quando
  `fromAccountId === accountId` ou `toAccountId === accountId`.
- Saldo e caixinha: vêm de `GET` da conta (`balance`, `savingsBalance`). Quando a transferência muda a conta, o hook já invalida `get-accounts`, `get-accountoptions` e `get-transfers`. A query do detalhe da conta também precisa ser invalidada.

## Regras no front

- Conta inexistente ou de outro usuário: mostrar "Conta não encontrada" com link para voltar à lista.
- Conta inativa: as abas continuam visíveis, mas os botões de criar cartão e transferir ficam desabilitados, com aviso.
- Ao excluir a conta pelo detalhe: voltar para `/accounts` com toast de sucesso.
- Editar cartão: o campo de conta não aparece dentro da conta. Hoje o cartão não muda de conta pelo detalhe. (Ver decisão em aberto 2.)

## Decisões em aberto (preciso da sua aprovação)

1. **Abas:** "Resumo", "Cartões" e "Transferências", como acima? Quer outra aba, por exemplo "Transações" da conta?
2. **Mudar a conta de um cartão:** recomendo não permitir pelo detalhe. O cartão fica na conta em que foi criado. Se quiser mover, a edição ficaria só fora do detalhe. Confirma?
3. **Pagamento de fatura:** manter o seletor de conta, pré-preenchido com a conta do cartão (recomendo), ou fixar sempre a conta do cartão?

## Como será testado

- `npx tsc -p tsconfig.app.json --noEmit` e `npx eslint .`, sem novos erros. Linha de base: erro de `src/hooks/useUser.ts` e 11 erros de lint já existentes.
- Navegação: clicar no card abre `/accounts/:id`, a aba muda pela URL, o botão voltar funciona, id inválido mostra "não encontrada".
- Cartão criado no detalhe aparece só nessa conta. Transferência criada no detalhe aparece no detalhe e não nas outras contas.
- Os três tipos de transferência no detalhe: saldo e caixinha mudam na conta certa. Saldo negativo é recusado pela API e mostra erro.
- Pagamento de fatura pré-preenchido com a conta do cartão.
- Teste no navegador contra a API em uma cópia do banco, sem tocar no `conde_finance`.
