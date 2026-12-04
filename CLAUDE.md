# CLAUDE.md

Contexto do projeto para o Claude Code. Mantenha este arquivo atualizado quando decisões, convenções ou o
estado do trabalho mudarem.

## Regras de trabalho (obrigatórias)

- **Nunca implemente nada sem a sua permissão.** Explique o que pretende fazer e espere o "ok" antes de criar,
  editar ou apagar arquivos. Ler arquivos e rodar build/lint para investigar não precisa de autorização.
- **Mudança grande: pergunte ou crie um spec.** Se a alteração for grande (várias telas ou componentes, novo fluxo,
  refatoração ampla, nova dependência), pergunte antes ou crie um spec em `docs/specs/<nome>.md` com: objetivo,
  arquivos que mudam, decisões e alternativas, riscos e como será testado. Só implemente depois da sua aprovação.
- **Nunca faça commit sem a sua permissão.** Isso vale também para `git add` seguido de commit e para qualquer
  `git commit --amend`.
- **Fluxo de branches:** todo o trabalho vai para a branch `develop` primeiro. A `main` só recebe mudanças depois
  que você aprovar a passagem de `develop` para `main`. Nunca commite direto na `main`.
- **Comentários só quando necessário.** Não deixe comentários soltos no código. Comente apenas funções e
  componentes que precisem de explicação, de forma curta.
- **Mais de um caminho ou decisão:** antes de escolher, apresente as opções, indique a recomendada e espere você
  decidir.

## O que é o projeto

**Conde Finance (frontend):** SPA em React que consome a **CondeFinance API** (Spring Boot, repositório
`conde-finance-api`). É um app de gestão financeira **pessoal**: bancos, contas, categorias e transações de
receita e despesa, com dashboard de saldos e gráficos. Uso pessoal, sem cadastro público de vários usuários
no front.

## Stack

- React 19 · TypeScript ~5.9 · Vite 7
- Tailwind CSS 4 · shadcn/ui (estilo `new-york`, cor base `neutral`, ícones `lucide-react`)
- react-router-dom 7 · TanStack Query 5 · TanStack Table 8
- react-hook-form + zod · axios · recharts · date-fns · sonner (toasts) · next-themes (tema claro/escuro)

## Comandos

```bash
npm install          # instalar dependências
npm run dev          # servidor de desenvolvimento (Vite)
npm run build        # tsc -b && vite build
npm run lint         # ESLint
npm run preview      # servir o build localmente
```

`npm run build` hoje falha por um erro de TypeScript em `src/hooks/useUser.ts` (`useUsers` com assinatura
quebrada), que já existia antes do redesign. `npx vite build` compila normalmente.

## Configuração do ambiente

- A URL da API vem da variável `VITE_API_URL`, lida em `src/lib/api.ts`. Defina-a no `.env` da raiz, que não é
  versionado.
- **Não leia nem exiba o conteúdo de `.env`** (contém configuração do ambiente).
- No Docker, `VITE_API_URL` entra como `ARG` durante o build da imagem.

## Estrutura (`src/`)

| Pasta | Papel |
|---|---|
| `pages/` | Telas: `DashboardPage`, `BankPage`, `AccountPage`, `CategoryPage`, `TransactionPage`, `Login`, `Register`, `NotFoundPage` |
| `components/` | Componentes por domínio (`account`, `bank`, `category`, `transaction`, `dashboard`, `auth`), `layout/` (Layout e AuthLayout), `common/` e `ui/` (componentes shadcn) |
| `routes/` | `Router.tsx` (rotas), `paths.ts` (caminhos), `ProtectedRoute.tsx` |
| `services/` | Chamadas HTTP por entidade, usando o cliente `api` de `lib/api.ts` |
| `hooks/` | Hooks de dados com TanStack Query (`useAccount`, `useTransaction` etc.) |
| `schemas/` | Validações zod dos formulários |
| `types/` | Tipos das entidades, requisições, respostas e filtros |
| `contexts/` | `AuthContext` (sessão e usuário logado) |
| `lib/` | Cliente HTTP, armazenamento do token, utilitários |

Rotas em `paths.ts`: `/login`, `/register`, `/home` (dashboard), `/banks`, `/accounts`, `/categories`,
`/transactions`. Rotas protegidas passam por `ProtectedRoute`.

## Convenções

- **Idioma:** código (variáveis, funções, arquivos) em inglês; textos da interface em português.
- Formulários com react-hook-form + zod; dados do servidor com TanStack Query.
- Componentes de `components/ui/` vêm do shadcn. Prefira adicioná-los pelo CLI do shadcn a editar à mão.
- Cores e estilos usam os tokens do tema (`bg-primary`, `text-muted-foreground`, `bg-sidebar` etc.), não cores
  fixas como `bg-blue-100`, para que o modo escuro funcione.

## Deploy

- Todo push na `main` dispara `.github/workflows/deploy.yml`: build da imagem Docker com Node 20, serve o `dist/`
  com nginx e publica no servidor (porta 3000).
- `develop` não dispara deploy. Só a `main` publica em produção, por isso ela só recebe o que você aprovar.

## Estado do trabalho (atualizar ao mexer)

- Branch atual: `develop` (criada a partir da `main`, sem commits próprios).
- **Redesign visual em andamento, ainda sem commit.** Arquivos alterados: `src/index.css` (tema, removidas as
  sobras do template Vite), `src/components/layout/Layout.tsx` (sidebar, cabeçalho e container),
  `src/components/dashboard/DashboardTotalsCard.tsx` (cores do tema).
- Pendências conhecidas, sem decisão ainda:
  - Os totais do dashboard usam valores fixos (12, 5, R$ 10.000,00, 45). Ligá-los aos dados reais é uma
    mudança funcional.
  - `src/App.tsx` e `src/App.css` não são usados por nenhuma rota. Podem ser removidos após aprovação.
  - `src/components/category/CategoryForm.tsx` tem uma alteração de espaços que não faz parte do redesign.
  - O erro de TypeScript em `useUser.ts` bloqueia `npm run build`.
