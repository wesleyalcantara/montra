-- ============================================================================
-- 0003 · Row Level Security (RLS) e permissões
-- ============================================================================
-- Modelo de segurança:
--   * RLS ligada em TODAS as tabelas. Sem política = sem acesso.
--   * Dois níveis de proteção: GRANT (que operações e colunas) + RLS (que linhas).
--   * `anon` (visitante) só lê planos e modelos; páginas públicas só através de
--     public.get_public_page().
--   * `authenticated` só vê e altera os seus próprios dados.
--   * Subscrições, estatísticas e endereços reservados NÃO são escritos pelo
--     utilizador: só o servidor (chave secreta / service_role) ou gatilhos.
--   * (select auth.uid()) em vez de auth.uid() para o Postgres avaliar uma só vez por consulta.
-- ============================================================================

-- 1) Ligar RLS em todas as tabelas
alter table public.plans             enable row level security;
alter table public.templates         enable row level security;
alter table public.reserved_slugs    enable row level security;
alter table public.profiles          enable row level security;
alter table public.subscriptions     enable row level security;
alter table public.businesses        enable row level security;
alter table public.business_pages    enable row level security;
alter table public.business_services enable row level security;
alter table public.business_images   enable row level security;
alter table public.page_analytics    enable row level security;

-- 2) Fechar tudo e abrir só o necessário (o Supabase dá permissões amplas por defeito)
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

-- Tabelas novas criadas por este papel ficam fechadas até receberem GRANT explícito.
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- 3) Dados de referência: leitura pública (só ativos)
grant select on public.plans, public.templates to anon, authenticated;

create policy plans_read_active on public.plans
  for select to anon, authenticated using (is_active);
create policy templates_read_active on public.templates
  for select to anon, authenticated using (is_active);

-- reserved_slugs: sem políticas nem permissões (só gatilhos e o servidor a usam).

-- 4) Perfis: ler e alterar o próprio (só o nome de apresentação)
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy profiles_read_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- 5) Subscrições: só leitura da própria (nunca escrita pelo utilizador)
grant select on public.subscriptions to authenticated;

create policy subscriptions_read_own on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()));

-- 6) Negócios
grant select, delete on public.businesses to authenticated;
grant insert (owner_id, name, category, tagline, description, story, address, postal_code, city,
              phone, whatsapp, email, instagram, facebook, tiktok, linkedin, opening_hours, hidden_fields)
  on public.businesses to authenticated;
grant update (name, category, tagline, description, story, address, postal_code, city,
              phone, whatsapp, email, instagram, facebook, tiktok, linkedin, opening_hours, hidden_fields)
  on public.businesses to authenticated;

create policy businesses_read_own on public.businesses
  for select to authenticated using (owner_id = (select auth.uid()));
create policy businesses_insert_own on public.businesses
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy businesses_update_own on public.businesses
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy businesses_delete_own on public.businesses
  for delete to authenticated using (owner_id = (select auth.uid()));

-- 7) Páginas, serviços e imagens: acesso através do dono do negócio
grant select, delete on public.business_pages to authenticated;
grant insert (business_id, slug, template_id, status, primary_color, secondary_color,
              layout_variant, sections, show_contact_form)
  on public.business_pages to authenticated;
grant update (slug, template_id, status, primary_color, secondary_color,
              layout_variant, sections, show_contact_form)
  on public.business_pages to authenticated;

create policy business_pages_read_own on public.business_pages
  for select to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_pages.business_id and b.owner_id = (select auth.uid())));
create policy business_pages_insert_own on public.business_pages
  for insert to authenticated
  with check (exists (select 1 from public.businesses b
                       where b.id = business_pages.business_id and b.owner_id = (select auth.uid())));
create policy business_pages_update_own on public.business_pages
  for update to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_pages.business_id and b.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.businesses b
                       where b.id = business_pages.business_id and b.owner_id = (select auth.uid())));
create policy business_pages_delete_own on public.business_pages
  for delete to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_pages.business_id and b.owner_id = (select auth.uid())));

grant select, delete on public.business_services to authenticated;
grant insert (business_id, name, description, price_text, sort_order)
  on public.business_services to authenticated;
grant update (name, description, price_text, sort_order)
  on public.business_services to authenticated;

create policy business_services_read_own on public.business_services
  for select to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_services.business_id and b.owner_id = (select auth.uid())));
create policy business_services_insert_own on public.business_services
  for insert to authenticated
  with check (exists (select 1 from public.businesses b
                       where b.id = business_services.business_id and b.owner_id = (select auth.uid())));
create policy business_services_update_own on public.business_services
  for update to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_services.business_id and b.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.businesses b
                       where b.id = business_services.business_id and b.owner_id = (select auth.uid())));
create policy business_services_delete_own on public.business_services
  for delete to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_services.business_id and b.owner_id = (select auth.uid())));

grant select, delete on public.business_images to authenticated;
grant insert (business_id, storage_path, thumb_path, alt_text, width, height, size_bytes, is_primary, sort_order)
  on public.business_images to authenticated;
grant update (alt_text, is_primary, sort_order)
  on public.business_images to authenticated;

create policy business_images_read_own on public.business_images
  for select to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_images.business_id and b.owner_id = (select auth.uid())));
create policy business_images_insert_own on public.business_images
  for insert to authenticated
  with check (exists (select 1 from public.businesses b
                       where b.id = business_images.business_id and b.owner_id = (select auth.uid())));
create policy business_images_update_own on public.business_images
  for update to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_images.business_id and b.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.businesses b
                       where b.id = business_images.business_id and b.owner_id = (select auth.uid())));
create policy business_images_delete_own on public.business_images
  for delete to authenticated
  using (exists (select 1 from public.businesses b
                  where b.id = business_images.business_id and b.owner_id = (select auth.uid())));

-- 8) Estatísticas: o dono lê as da sua página; ninguém escreve diretamente
grant select on public.page_analytics to authenticated;

create policy page_analytics_read_own on public.page_analytics
  for select to authenticated
  using (exists (select 1
                   from public.business_pages p
                   join public.businesses b on b.id = p.business_id
                  where p.id = page_analytics.page_id and b.owner_id = (select auth.uid())));

-- 9) Funções chamáveis pela API: apenas a leitura de páginas públicas
grant execute on function public.get_public_page(text) to anon, authenticated;
