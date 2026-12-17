# Spec: caixinhas com nome e transferências no front

Status: **implementada, aguardando teste manual**. Adapta o front ao contrato da API `docs/specs/caixinhas.md` (branch `develop` da API, merge `4dde4e3`).
Branch: `feature/conta-detalhe-abas-front`.

## O que mudou na API

- Uma conta tem várias caixinhas, cada uma com nome, saldo e status.
- `POST /api/savings`, `GET /api/savings?accountId=`, `PATCH /api/savings/{id}` (nome ou ativa), `DELETE /api/savings/{id}` (204 quando exclui, 200 com a caixinha quando só inativa).
- Transferência ganha `fromSavingsId` e `toSavingsId`. Novo tipo `SAVINGS_TO_SAVINGS`.
- Por tipo, a API espera:
  - `ACCOUNT_TO_SAVINGS`: `toSavingsId`
  - `SAVINGS_TO_ACCOUNT`: `fromSavingsId`
  - `SAVINGS_TO_SAVINGS`: `fromSavingsId` e `toSavingsId`, da mesma conta
  - `ACCOUNT_TO_ACCOUNT`: `fromAccountId` e `toAccountId`
- `savingsBalance` da conta continua existindo: é o total das caixinhas.
- Conta com caixinha não pode ser excluída.

## O que o front faz

- **Resumo da conta:** seção "Caixinhas" com lista, saldo de cada uma, nova caixinha, renomear, ativar/inativar e excluir. Excluir inativa a caixinha quando ela tem transferências ou saldo.
- **Transferir (no detalhe da conta):** quatro tipos, com as caixinhas da própria conta:
  - "Para a caixinha": escolhe a caixinha de destino (só ativas).
  - "Da caixinha": escolhe a caixinha de origem (pode ser inativa).
  - "Entre caixinhas": origem e destino, diferentes.
  - "Para outra conta": escolhe a conta de destino.
- **Lista de transferências:** mostra os nomes das caixinhas e das contas envolvidas.
- **Conta inativa:** não cria caixinha nem transferência.
- **Menu de ações:** o item "Ativar/Desativar" agora executa a ação (antes ficava sem efeito).

## Não verificado

- Chamadas reais contra a API (não subi a API nem usei cópia do banco nesta etapa).
- Teste no navegador dos quatro tipos, das regras de inativa e da exclusão com saldo.
