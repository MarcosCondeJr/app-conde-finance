# Spec: redesign pessoal do Conde Finance

Status: **aprovado** (direção A, motion, Outfit + Inter, dashboard só visual).

## Objetivo

Refazer o visual do frontend para um app **pessoal** (uso só do dono), mais fluido, dinâmico e acolhedor, sem
cara de sistema corporativo. Precisa ser leve de usar e fácil de entender. A funcionalidade não muda.

## Direção recomendada: "Fluido e pessoal"

- **Identidade:** violeta da marca como cor principal, com fundos suaves e gradientes discretos.
- **Forma:** cantos bem arredondados, cards com mais respiro, menos bordas duras e sombras leves.
- **Tipografia:** uma fonte com personalidade para títulos e números (ex.: `Outfit` ou `Plus Jakarta Sans`) e
  uma fonte de texto limpa para o resto. Valores em destaque, com tamanho grande.
- **Movimento:** transições suaves entre telas, listas que entram com leve animação e números que animam ao
  carregar. Respeitar `prefers-reduced-motion`.
- **Navegação:** sidebar no desktop; barra inferior fixa no celular, com os 5 atalhos.
- **Saudação:** cabeçalho do dashboard com um cumprimento pessoal e o mês atual.
- **Tema:** claro e escuro mantidos.

## Alternativas

| Opção | Sensação | Prós | Contras |
|---|---|---|---|
| **A. Fluido e pessoal (recomendada)** | Suave, orgânica, acolhedora | Equilibrada, fácil de manter, bonita sem exagero | Menos "uau" que a C |
| B. Editorial | Diário pessoal, tipografia expressiva, quase sem cards | Muito única e calma | Mais difícil de ler números e tabelas; exige mais trabalho |
| C. Dinâmica e colorida | Vibrante, cheia de cores e animações fortes | Muito atrativa à primeira vista | Pode cansar no uso diário; mais risco de ficar exagerada |

## O que muda

- **Tema (`src/index.css`):** novos tokens de cor, raio, sombras e fontes.
- **Layout (`Layout.tsx`):** sidebar refinada no desktop, barra inferior no celular, cabeçalho com saudação.
- **Dashboard:** cards de totais maiores, gráficos com cores do tema e cabeçalho pessoal.
- **Listagens e formulários:** tabelas e formulários com espaçamento mais leve e estados vazios amigáveis.
- **Login e cadastro:** mesma linguagem visual.
- **Componentes shadcn (`components/ui/`):** ajustes de estilo nos componentes usados.

## Decisões que dependem de você

1. **Nova dependência de animação** (`motion`, antes `framer-motion`). Sem ela, as animações ficam só em CSS.
2. **Fonte nova** carregada do Google Fonts.
3. **Totais do dashboard:** hoje são valores fixos. Ligá-los aos dados reais fica fora deste redesign, a não ser
   que você peça.

## Riscos

- Animações excessivas podem cansar. Manter discretas.
- Trocar classes de cor pode quebrar o modo escuro. Testar nos dois temas.
- A rota protegida está temporariamente sem checagem de login (`ProtectedRoute.tsx`). Reverter antes de publicar.

## Como será testado

- `npx vite build` sem erros.
- Revisão visual com `npm run dev` em desktop e celular, nos temas claro e escuro, em cada tela.
- Conferir que nenhuma função mudou (formulários, filtros, paginação, saldos).

## Fora de escopo

- Mudanças de API ou de regras de negócio.
- Dados reais no dashboard (só se você pedir).
