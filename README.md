# Montra

Plataforma SaaS para criar uma página profissional para um pequeno negócio em poucos minutos.

**Estado: Fase 2 de 7.** Fase 1: estrutura, design system e página institucional. Fase 2: base de dados com RLS, autenticação (registo, entrada, recuperação de palavra-passe) e um `/painel` provisório. A criação de páginas chega nas Fases 3 a 5.

> Para ligar um projeto Supabase, siga **`docs/supabase-setup.md`** e confirme com `npm run check:supabase`. Sem as variáveis do Supabase o site funciona, e as páginas de conta mostram "O serviço de contas não está disponível".

## Requisitos

- Node.js 20.9 ou superior para correr o site (`npm test` precisa de Node 22 ou superior)
- npm

## Começar

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Comando             | O que faz                                                          |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Servidor de desenvolvimento                                        |
| `npm run build`     | Build de produção                                                  |
| `npm run start`     | Serve o build de produção                                          |
| `npm run lint`      | ESLint                                                             |
| `npm run typecheck` | Verificação de tipos (TypeScript)                                  |
| `npm test`          | Testes (validação, redirecionamentos seguros, configuração)        |
| `npm run db:config` | Gera `supabase/seed/config.sql` a partir de `src/config`           |
| `npm run db:check`  | Falha se `supabase/seed/config.sql` estiver desatualizado          |
| `npm run check:supabase` | Verifica (só leitura) se o projeto Supabase está bem configurado |

## Variáveis de ambiente

| Variável                                | Obrigatória | Para quê                                              |
| --------------------------------------- | ----------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                  | produção    | URL público do site (metadados, robots, sitemap)      |
| `NEXT_PUBLIC_SUPABASE_URL`              | para contas | URL do projeto Supabase                               |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  | para contas | Chave publishable do Supabase (`sb_publishable_...`)  |
| `NEXT_PUBLIC_CONTACT_EMAIL`             | não         | Email de contacto no rodapé                           |
| `NEXT_PUBLIC_LEGAL_ENTITY_NAME`         | não         | Entidade responsável (rodapé)                         |
| `NEXT_PUBLIC_LEGAL_TAX_ID`              | não         | NIF (rodapé)                                          |
| `NEXT_PUBLIC_LEGAL_ADDRESS`             | não         | Morada da entidade (rodapé)                           |

As variáveis `NEXT_PUBLIC_*` ficam visíveis no browser e são lidas no arranque/build. **Nunca colocar aqui chaves secretas** (`sb_secret_...`, `service_role`).

## Estrutura

```text
src/
  app/                páginas e rotas (/entrar, /registar, /painel, /auth/confirm...)
  proxy.ts            renova a sessão e redireciona nas rotas de conta
  components/
    ui/               design system: button, input, field, label, container, section...
    auth/             formulários de conta
    layout/ marketing/ brand/ legal/
  config/             FONTE ÚNICA: site, planos, modelos, categorias, endereços reservados
  content/            textos editáveis (FAQ)
  lib/
    supabase/         clientes Supabase (server.ts, proxy.ts)
    auth/             ações, validação, sessão, redirecionamentos seguros
supabase/             migrações SQL, seed gerado e testes de segurança (ver supabase/README.md)
scripts/              gerador do seed (db:config), verificador do Supabase (check-supabase.ts) e testes da base de dados (test-db.sh)
docs/                 guias (supabase-setup.md)
```

## Onde alterar o quê

| Quero alterar...                               | Ficheiro                                      |
| ---------------------------------------------- | --------------------------------------------- |
| Nome da marca, domínio de exemplo, contactos   | `src/config/site.ts`                          |
| Preços, limites e funcionalidades dos planos   | `src/config/plans.ts`, depois `npm run db:config` |
| Modelos e a que plano pertencem                | `src/config/templates.ts`, depois `npm run db:config` |
| Endereços que negócios não podem usar          | `src/config/reserved-slugs.ts`, depois `npm run db:config` |
| Categorias de negócio                          | `src/config/categories.ts`                    |
| Perguntas frequentes                           | `src/content/faq.ts`                          |
| Cores, tipografia, raios, animações            | `src/app/globals.css` (bloco `@theme`)        |

`plans.ts` é a fonte única de preços e limites: alimenta o site, a FAQ e (através de `db:config`) a tabela `plans`, que a base de dados usa para decidir o que cada plano pode fazer.

## Autenticação (como funciona)

- Contas e sessões são do Supabase Auth. A sessão fica em cookies geridos por `@supabase/ssr`.
- `src/proxy.ts` corre só em `/painel`, `/entrar` e `/registar` (a página inicial e as páginas públicas ficam estáticas).
- Cada página protegida volta a verificar a sessão no servidor com `getClaims()` (`src/lib/auth/session.ts`). O proxy não é a única barreira.
- Com Cache Components, qualquer leitura de sessão tem de estar dentro de `<Suspense>`.
- Confirmação de conta e recuperação de palavra-passe usam ligações `token_hash` (`/auth/confirm`): é preciso alterar os modelos de email no Supabase (ver o guia).
- Mensagens de erro e de sucesso não revelam se um email tem conta.

## Segurança da base de dados

RLS ligada em todas as tabelas, permissões mínimas por coluna, páginas públicas só através de `get_public_page()`, validações no próprio esquema. Resumo em `supabase/README.md`; 83 verificações automáticas em `supabase/tests/database/security.test.sql`.

## Design system

- **Tipografia:** Bricolage Grotesque (variável), servida pelo próprio site, sem pedidos ao Google Fonts.
- **Cor:** uma única cor de marca, verde-pinho (`brand-50` a `brand-950`), neutros esverdeados e vermelho só para erros (`danger-*`).
- **Forma:** botões e campos `rounded-control` (10 px); contentores 12 a 16 px.
- **Movimento:** só a "montagem" da página de exemplo no hero, desligada com `prefers-reduced-motion`.
- **Miniaturas de páginas** (`.mock-frame` e `.mock-scale`): desenham-se numa largura fixa e encolhem com o contentor (unidades `cqw`), sem JavaScript.
- **Componentes base:** `Button`, `ButtonLink`, `Input`, `Field`, `Label`, `FormMessage`, `SubmitButton`, `TextLink`, `Container`, `Section`, `SectionHeading`.

## Notas sobre o Next.js 16.4 deste projeto

- `cacheComponents` e `partialPrefetching` estão ligados (valores por defeito do `create-next-app`). Em componentes de servidor pré-renderizados não se pode usar `new Date()`, `Math.random()` nem `crypto.randomUUID()`: o build falha.
- A documentação da versão instalada está em `node_modules/next/dist/docs/`.
- O `AGENTS.md` é gerado pelo próprio Next.js (orientações para assistentes de código).
- Os endereços públicos dos negócios vão viver na raiz (`/<endereço>`): qualquer rota nova de topo em `src/app` tem de ser acrescentada a `src/config/reserved-slugs.ts` (o `npm test` avisa se faltar).

## Deploy (Vercel)

1. Importar o repositório na Vercel.
2. Definir as variáveis de ambiente (`NEXT_PUBLIC_SITE_URL` e as do Supabase).
3. Fazer deploy.

**Atenção:** o plano Hobby da Vercel só pode ser usado para fins pessoais e não comerciais. Antes de cobrar clientes é preciso o plano Pro (ou outro alojamento). O plano gratuito do Supabase também não é adequado a produção com clientes (pausa por inatividade e sem cópias de segurança automáticas).

## Provisório / por fazer

- O domínio `montra.pt` usado nos exemplos é provisório: substituir pelo domínio real em `src/config/site.ts`.
- `/painel` é provisório até à Fase 3.
- `/termos` e `/privacidade` são marcadores: o texto final deve ser revisto por um profissional antes do lançamento (o registo já os referencia).
- O rodapé só mostra email e dados legais depois de preenchidos nas variáveis de ambiente.
- Alguns clientes de email abrem as ligações automaticamente e gastam o token; se isso acontecer, passa-se a uma página intermédia com botão (Fase 7).
- Email de produção: configurar SMTP próprio no Supabase antes do lançamento.
- As miniaturas dos modelos são ilustrativas; os modelos reais chegam na Fase 5.
