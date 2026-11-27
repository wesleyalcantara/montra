# Base de dados (Supabase)

```text
supabase/
  migrations/   estrutura, funções, RLS e armazenamento (executar por esta ordem)
  seed/         config.sql: planos, modelos e endereços reservados (GERADO, não editar)
  tests/        testes de segurança (pgTAP) e utilitários para os correr sem Supabase
```

## Ordem de execução

1. `migrations/20261118120000_schema.sql`: tabelas, restrições e índices
2. `migrations/20261118120100_functions_triggers.sql`: gatilhos e funções (registo, endereços, página pública)
3. `migrations/20261118120200_rls_permissions.sql`: Row Level Security e permissões
4. `migrations/20261118120300_storage.sql`: bucket de imagens e políticas
5. `seed/config.sql`: planos, modelos e endereços reservados

Passo a passo no Supabase (SQL Editor ou CLI): ver `docs/supabase-setup.md`. Depois de aplicar tudo, `npm run check:supabase` confirma a configuração.

## Mudar preços, limites, modelos ou endereços reservados

Editar `src/config/plans.ts`, `templates.ts` ou `reserved-slugs.ts` e depois:

```bash
npm run db:config    # regenera supabase/seed/config.sql
```

Correr o ficheiro gerado no SQL Editor (é idempotente). `npm run db:check` e `npm test` falham se o ficheiro estiver desatualizado.

## Alterar a estrutura

Nunca editar uma migração já executada num projeto: criar uma migração nova com data posterior (`AAAAMMDDHHMMSS_descricao.sql`).

## Segurança em resumo

- RLS ligada em todas as tabelas; sem política = sem acesso.
- Visitantes só leem planos e modelos. Páginas públicas só através de `public.get_public_page(slug)`, que respeita os campos escondidos e nunca devolve ids de utilizadores.
- Utilizadores só veem e alteram os seus dados. Subscrições, estatísticas e endereços reservados só são escritos pelo servidor.
- Cores, ligações, telefones e endereços são validados na própria base de dados (defesa contra injeção de CSS e `javascript:`).

## Testar a base de dados

Com Postgres e pgTAP instalados (sem Supabase):

```bash
PGHOST=localhost PGUSER=postgres PGPASSWORD=... bash scripts/test-db.sh
```

Com a Supabase CLI e Docker: `npx supabase test db`. Os testes correm numa transação e não deixam dados.
