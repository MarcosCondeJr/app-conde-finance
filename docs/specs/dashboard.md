# Spec: dashboard com dados reais

Status: **rascunho, aguardando aprovação**. Nada implementado.
Branch sugerida: `feature/dashboard-front`, a partir de `develop`.
Depende de: endpoint novo na API, `GET /api/dashboard` (ver seção própria).

## Problemas atuais

- O card de totais usa valores fixos no código (12, 5, "R$ 10.000,00", 45).
- Os gráficos calculam sobre a primeira página de transações, contas e categorias (tamanho 10). Com mais de 10 itens, os números ficam errados.

## Decisões

- **Período:** seletor de mês na página, com o mês atual como padrão. Totais e top 5 usam o mês escolhido.
- **Série "Receitas x despesas":** 6 meses terminando no mês escolhido.
- **Filtro de saldo:** um controle com três opções, aplicado ao card "Saldo total" e ao gráfico "Saldo por conta":
  - **Tudo:** conta + caixinha (padrão)
  - **Só contas:** só o saldo em conta
  - **Só caixinhas:** só o total guardado em caixinhas
- O filtro é feito no front, sem nova chamada à API, porque a resposta já traz saldo e caixinha por conta.
- Crédito conta no mês da fatura, igual ao balanço mensal. Transferências não entram em receita, despesa nem contagem.

## Contrato da API

`GET /api/dashboard?month=yyyy-MM`

```json
{
  "month": "2026-12",
  "totals": {
    "revenue": 0,
    "expense": 0,
    "transactionCount": 0
  },
  "monthlySeries": [
    { "month": "2026-07", "revenue": 0, "expense": 0 }
  ],
  "accounts": [
    { "id": 1, "name": "Nubank", "balance": 0, "savingsBalance": 0, "active": true }
  ],
  "topExpenseCategories": [
    { "categoryId": 3, "name": "Alimentação", "total": 0, "percent": 0 }
  ]
}
```

- `totals.revenue` e `totals.expense`: mesma regra de `/api/monthly-balance`.
- `transactionCount`: quantidade de lançamentos do mês, sem transferências. Parcela de compra no crédito conta como um lançamento no mês da sua fatura.
- `monthlySeries`: 6 meses, do mais antigo ao mais recente, incluindo meses sem movimento (valores zero).
- `accounts`: todas as contas do usuário, ativas e inativas. O front decide o que mostrar pelo filtro.
- `topExpenseCategories`: até 5 categorias de despesa, ordenadas pelo total, com percentual sobre o total de despesas do mês.
- Saldo total no front = soma de `balance` (filtro "Só contas"), `savingsBalance` (filtro "Só caixinhas") ou ambos (filtro "Tudo").

## Arquivos previstos (front)

- Tipos: `types/dashboard/Dashboard.ts`.
- Serviço e hook: `services/dashboard.service.ts`, `hooks/useDashboard.ts`.
- Página: `pages/DashboardPage.tsx`, com seletor de mês e filtro de saldo.
- Componentes: `components/dashboard/DashboardTotalsCard.tsx` passa a receber dados reais. `RevenueExpenseChart`, `BalanceAccountChart` e `ExpenseCategories` passam a receber os dados prontos do endpoint, sem cálculo próprio sobre listas paginadas.
- Filtro: `components/dashboard/BalanceScopeFilter.tsx` (três opções).

## Regras no front

- Mês futuro: bloqueado no seletor.
- Estados vazios: manter as mensagens atuais dos gráficos quando não há dados.
- Ao trocar o mês, mostrar o carregamento do dashboard inteiro.

## Como será testado

- `npx tsc -p tsconfig.app.json --noEmit` e `npx eslint .`, sem novos erros. Linha de base: erro de `useUser.ts` e 12 erros de lint já existentes.
- Navegador, contra a API da `develop` numa cópia do banco:
  - Totais batem com o balanço do mesmo mês.
  - Mais de 10 contas e mais de 10 categorias aparecem todas.
  - Compra no crédito após o fechamento aparece no mês da fatura.
  - Filtro de saldo: "Só contas" e "Só caixinhas" somam corretamente ao total de "Tudo".
  - Mês sem movimento mostra zeros e o estado vazio.
