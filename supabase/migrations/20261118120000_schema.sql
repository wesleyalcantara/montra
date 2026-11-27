-- ============================================================================
-- 0001 · Esquema base
-- ============================================================================
-- Cria tabelas, restrições (constraints) e índices. Não define permissões:
--   20261118120100 · funções e gatilhos
--   20261118120200 · Row Level Security e permissões
--   20261118120300 · armazenamento de imagens (Storage)
--
-- Princípios:
--   * A aplicação valida tudo, mas a base de dados é a última barreira:
--     formatos, tamanhos e valores permitidos também estão aqui.
--   * Campos opcionais aceitam NULL, nunca texto vazio (a aplicação converte
--     "" em NULL antes de gravar).
--   * Preços, limites, modelos e endereços reservados NÃO se escrevem à mão:
--     vêm de src/config através de `npm run db:config` (supabase/seed/config.sql).
-- ============================================================================

-- Ligações a redes sociais: URL https ou nome de utilizador (com @ opcional).
-- Impede valores como "javascript:..." que seriam perigosos num href.
create domain public.social_link as text
  constraint social_link_format
  check (value ~ '^(https://[^[:space:]]{1,190}|@?[A-Za-z0-9._-]{1,64})$');

-- ---------------------------------------------------------------------------
-- Dados de referência (geridos a partir de src/config)
-- ---------------------------------------------------------------------------

create table public.plans (
  id                  text primary key check (id ~ '^[a-z][a-z0-9_]{1,30}$'),
  name                text not null check (length(btrim(name)) between 1 and 60),
  price_monthly_cents integer not null default 0 check (price_monthly_cents >= 0),
  -- Espelho de PlanLimits (src/config/plans.ts). Chaves em falta valem 0/false:
  -- a ausência de um limite nunca concede mais do que o plano gratuito.
  limits              jsonb not null default '{}'::jsonb check (jsonb_typeof(limits) = 'object'),
  sort_order          smallint not null default 0,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
comment on table public.plans is 'Planos e limites. Fonte: src/config/plans.ts (npm run db:config).';

create table public.templates (
  id         text primary key check (id ~ '^[a-z][a-z0-9_]{1,30}$'),
  name       text not null check (length(btrim(name)) between 1 and 60),
  tier       text not null check (tier in ('free', 'basic', 'premium')),
  sort_order smallint not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.templates is 'Modelos de página. Fonte: src/config/templates.ts (npm run db:config).';

-- Endereços que não podem ser usados por negócios (rotas da aplicação, etc.).
create table public.reserved_slugs (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table public.reserved_slugs is 'Endereços reservados. Fonte: src/config/reserved-slugs.ts (npm run db:config).';

-- ---------------------------------------------------------------------------
-- Utilizadores e subscrições
-- ---------------------------------------------------------------------------

-- Um perfil por utilizador de auth.users (criado por gatilho, ver 0002).
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (length(btrim(display_name)) between 1 and 80),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- O plano de cada utilizador. Só o servidor (ou o gatilho de registo) escreve aqui:
-- o utilizador nunca pode atribuir-se um plano (ver permissões em 0003).
create table public.subscriptions (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid not null references public.profiles (id) on delete cascade,
  plan_id                  text not null references public.plans (id),
  status                   text not null default 'active'
                             check (status in ('active', 'trialing', 'past_due', 'canceled')),
  -- 'manual' = atribuído à mão (testes); 'stripe' = preparado para o futuro.
  provider                 text not null default 'manual' check (provider in ('manual', 'stripe')),
  provider_customer_id     text check (length(provider_customer_id) <= 100),
  provider_subscription_id text check (length(provider_subscription_id) <= 100),
  current_period_end       timestamptz,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);
-- No máximo uma subscrição "viva" por utilizador.
create unique index subscriptions_one_live_per_user
  on public.subscriptions (user_id) where status in ('active', 'trialing', 'past_due');
create unique index subscriptions_provider_subscription_uniq
  on public.subscriptions (provider, provider_subscription_id) where provider_subscription_id is not null;

-- ---------------------------------------------------------------------------
-- Negócios e páginas
-- ---------------------------------------------------------------------------

create table public.businesses (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name          text not null check (length(btrim(name)) between 1 and 120),
  category      text not null check (category ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(category) <= 40),
  tagline       text check (length(tagline) <= 160),
  description   text check (length(description) <= 2000),
  story         text check (length(story) <= 4000),
  address       text check (length(address) <= 200),
  postal_code   text check (postal_code ~ '^[0-9A-Za-z -]{3,12}$'),
  city          text check (length(city) <= 80),
  phone         text check (phone ~ '^[0-9+() .-]{3,30}$'),
  whatsapp      text check (whatsapp ~ '^[0-9+() .-]{3,30}$'),
  email         text check (length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  instagram     public.social_link,
  facebook      public.social_link,
  tiktok        public.social_link,
  linkedin      public.social_link,
  opening_hours text check (length(opening_hours) <= 1000),
  -- Campos que o utilizador escolheu NÃO mostrar publicamente. O nome é sempre público.
  hidden_fields text[] not null default '{}'
    check (hidden_fields <@ array['tagline', 'description', 'story', 'services', 'address', 'postal_code',
                                  'city', 'phone', 'whatsapp', 'email', 'instagram', 'facebook', 'tiktok',
                                  'linkedin', 'opening_hours']::text[]),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index businesses_owner_id_idx on public.businesses (owner_id);

-- A página pública de um negócio (uma por negócio nesta versão).
create table public.business_pages (
  id              uuid primary key default gen_random_uuid(),
  business_id     uuid not null unique references public.businesses (id) on delete cascade,
  -- Endereço público: <domínio>/<slug>. Único e em minúsculas; reservados validados por gatilho.
  slug            text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 40),
  template_id     text references public.templates (id),
  status          text not null default 'draft' check (status in ('draft', 'published')),
  -- Cores validadas aqui porque vão parar a CSS na página pública (evita injeção de CSS).
  primary_color   text check (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  secondary_color text check (secondary_color ~ '^#[0-9a-fA-F]{6}$'),
  layout_variant  text not null default 'default' check (layout_variant ~ '^[a-z0-9_]{1,30}$'),
  -- Ordem e visibilidade das secções: [{"id": "services", "visible": true}, ...]
  sections        jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(sections) = 'array' and jsonb_array_length(sections) <= 30),
  show_contact_form boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint business_pages_publish_needs_slug_and_template
    check (status = 'draft' or (slug is not null and template_id is not null))
);
create index business_pages_published_idx on public.business_pages (slug) where status = 'published';

create table public.business_services (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 120),
  description text check (length(description) <= 500),
  -- Texto livre ("a partir de 15 €"): evita impor moeda e casas decimais por agora.
  price_text  text check (length(price_text) <= 60),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index business_services_business_idx on public.business_services (business_id, sort_order);

create table public.business_images (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  -- Caminho no bucket "business-images": <business_id>/<ficheiro>.webp
  -- (sem o id do utilizador, para os URLs públicos não revelarem identificadores de contas)
  storage_path text not null unique check (length(storage_path) <= 300),
  thumb_path   text unique check (length(thumb_path) <= 300),
  alt_text     text check (length(alt_text) <= 200),
  width        integer check (width > 0),
  height       integer check (height > 0),
  size_bytes   integer check (size_bytes between 1 and 10485760),
  is_primary   boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index business_images_business_idx on public.business_images (business_id, sort_order);
-- No máximo uma fotografia principal por negócio.
create unique index business_images_one_primary on public.business_images (business_id) where is_primary;

-- ---------------------------------------------------------------------------
-- Estatísticas
-- ---------------------------------------------------------------------------
-- Agregados DIÁRIOS (1 linha por página e dia) em vez de 1 linha por visita:
-- mantém a base de dados pequena (o plano gratuito do Supabase tem 500 MB) e
-- não guarda dados pessoais (sem IP nem identificadores de visitante).
create table public.page_analytics (
  page_id   uuid not null references public.business_pages (id) on delete cascade,
  day       date not null,
  views     integer not null default 0 check (views >= 0),
  -- Contadores extra para estatísticas avançadas: {"device": {"mobile": 3}, "referrer": {"google.com": 2}}
  breakdown jsonb not null default '{}'::jsonb check (jsonb_typeof(breakdown) = 'object'),
  primary key (page_id, day)
);
