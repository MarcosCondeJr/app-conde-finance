# Spec: balanço do mês e limite por categoria no front

Status: **aprovada** pelo dono do projeto em 11/12/2026. Implementada nesta branch.
Contrato de origem: `conde-finance-api`, `docs/specs/balanco-mensal-e-orcamento.md` (aprovada em 11/12/2026, já na `develop` da API).
Branch sugerida: `feature/balanco-limite-front`, a partir de `develop`.

## O que a API entrega

- **Vencimento da fatura** (V20): corrigido no back. O front só exibe `dueDate`, então não muda nada. Faturas já pagas não foram recalculadas.
- **Limite por categoria** (V21):
  - `GET /api/budget?month=yyyy-MM`: limite de cada categoria de despesa no mês.
  - `GET /api/budget/category/{categoryId}`: histórico de limites.
  - `PUT /api/budget`: `categoryId`, `startMonth`, `amount`. Cria ou troca o limite a partir do mês.
  - `DELETE /api/budget/{id}`: apaga um registro do histórico. Retorna 204.
- **Balanço do mês:** `GET /api/monthly-balance?month=yyyy-MM`. Campos: `revenue`, `expense`, `result`, `savedToSavings`, `withdrawnFromSavings`, `pendingRecurring`, `freeToSpend` e `categories` (total, limite, restante, percentual, `overLimit`).
- **Regra de mês do crédito:** compra no cartão conta no mês da fatura, não no da data. O front não calcula isso; ele só mostra o que a API devolve.

## Decisões propostas

1. **Tela de balanço:** nova rota `/balance`, com item no menu.
   - Seletor de mês (aceita mês futuro, para ver o previsto).
   - Cartões: receita, despesa, resultado, "pode gastar" (`freeToSpend`).
   - Linhas separadas: guardado em caixinha, uso de reserva e recorrências pendentes. Explicam o "pode gastar".
   - Tabela por categoria: total, limite, restante e barra de percentual. Categoria acima do limite fica destacada.
2. **Limite no cadastro de categoria:** campo "Limite mensal" no formulário de categoria de despesa, com início no mês atual.
   - Valor vazio envia `amount: null`, que remove o limite a partir do mês.
   - Botão "Histórico de limites" abre a lista do endpoint `/category/{id}`, com exclusão de registro.
3. **Mudar o limite não altera meses passados.** O front avisa isso no formulário.
4. **Só categoria de despesa** recebe limite. Receita não aparece no formulário de limite.
5. **Transferências** continuam fora do balanço, como já está na tela de contas.

## Arquivos previstos

- Tipos: `types/balance/MonthlyBalance.ts`, `types/balance/CategoryBalance.ts`, `types/budget/Budget.ts`, `types/budget/BudgetRequest.ts`.
- Serviços e hooks: `services/monthlyBalance.service.ts`, `services/budget.service.ts`, `hooks/useMonthlyBalance.ts`, `hooks/useBudget.ts`.
- Página e componentes: `pages/MonthlyBalancePage.tsx`, `components/balance/*`, `components/budget/*` (formulário de limite e histórico).
- Schema: `schemas/budget/budget.schema.ts` (valor não negativo, mês obrigatório).
- Rotas: `routes/paths.ts`, `routes/Router.tsx`, `components/layout/Layout.tsx`.
- Categorias: `components/category/*` (campo de limite).

## Regras no front

- Limite só para categoria de despesa.
- Valor não pode ser negativo. Vazio significa sem limite.
- Mês do balanço: sem restrição de futuro.
- Após salvar limite ou transação, invalidar `get-budget` e `get-monthly-balance`.

## Como será testado

- `npx tsc -p tsconfig.app.json --noEmit` e `npx eslint .`, sem novos erros. Linha de base: erro de `useUser.ts` e 12 erros de lint já existentes.
- Navegador, contra a API da `develop` numa cópia do banco:
  - Balanço de um mês passado e de um mês futuro.
  - Compra no crédito num dia após o fechamento aparece no mês da fatura.
  - Limite criado, trocado em um mês e removido, sem alterar meses anteriores.
  - Categoria acima do limite aparece destacada.
