-- ============================================================================
-- GERADO por `npm run db:config` a partir de src/config. NÃO editar à mão.
-- Idempotente: corre-se de novo sempre que planos, modelos ou endereços reservados mudarem.
-- Deve ser executado depois das migrações (supabase/migrations) e antes do primeiro registo.
-- ============================================================================
begin;

-- Planos
insert into public.plans (id, name, price_monthly_cents, limits, sort_order, is_active) values
  ('free', 'Gratuito', 0, '{"maxPages":1,"maxPhotos":5,"templateAccess":"free","customDomain":false,"removeBranding":false,"colorCustomization":false,"sectionCustomization":false,"extraContactButtons":false,"extraSections":false,"analytics":"none"}'::jsonb, 0, true),
  ('essential', 'Essencial', 399, '{"maxPages":1,"maxPhotos":15,"templateAccess":"basic","customDomain":false,"removeBranding":true,"colorCustomization":true,"sectionCustomization":true,"extraContactButtons":true,"extraSections":false,"analytics":"basic"}'::jsonb, 1, true),
  ('professional', 'Profissional', 699, '{"maxPages":1,"maxPhotos":40,"templateAccess":"all","customDomain":true,"removeBranding":true,"colorCustomization":true,"sectionCustomization":true,"extraContactButtons":true,"extraSections":true,"analytics":"advanced"}'::jsonb, 2, true)
on conflict (id) do update set
  name = excluded.name,
  price_monthly_cents = excluded.price_monthly_cents,
  limits = excluded.limits,
  sort_order = excluded.sort_order,
  is_active = true;
-- Planos que já não existem na configuração ficam inativos (as subscrições antigas mantêm-se válidas).
update public.plans set is_active = false where id not in ('free', 'essential', 'professional');

-- Modelos
insert into public.templates (id, name, tier, sort_order, is_active) values
  ('minimalista', 'Moderno e minimalista', 'free', 0, true),
  ('elegante', 'Elegante e sofisticado', 'basic', 1, true),
  ('comercial', 'Comercial e empresarial', 'basic', 2, true),
  ('criativo', 'Criativo e visual', 'basic', 3, true),
  ('simples', 'Simples e direto', 'free', 4, true)
on conflict (id) do update set
  name = excluded.name,
  tier = excluded.tier,
  sort_order = excluded.sort_order,
  is_active = true;
update public.templates set is_active = false where id not in ('minimalista', 'elegante', 'comercial', 'criativo', 'simples');

-- Endereços reservados
insert into public.reserved_slugs (slug) values
  ('admin'),
  ('administrador'),
  ('ajuda'),
  ('api'),
  ('app'),
  ('assets'),
  ('auth'),
  ('billing'),
  ('blog'),
  ('checkout'),
  ('conta'),
  ('contacto'),
  ('contactos'),
  ('contas'),
  ('cookies'),
  ('dashboard'),
  ('definicoes'),
  ('demo'),
  ('email'),
  ('entrar'),
  ('exemplo'),
  ('faq'),
  ('favicon'),
  ('health'),
  ('icon'),
  ('legal'),
  ('login'),
  ('logout'),
  ('mail'),
  ('modelos'),
  ('montra'),
  ('null'),
  ('pagamentos'),
  ('painel'),
  ('perfil'),
  ('perguntas'),
  ('planos'),
  ('precos'),
  ('privacidade'),
  ('public'),
  ('recuperar-palavra-passe'),
  ('redefinir-palavra-passe'),
  ('registar'),
  ('register'),
  ('robots'),
  ('root'),
  ('settings'),
  ('signin'),
  ('signup'),
  ('sitemap'),
  ('sobre'),
  ('static'),
  ('status'),
  ('stripe'),
  ('supabase'),
  ('suporte'),
  ('termos'),
  ('test'),
  ('teste'),
  ('undefined'),
  ('vercel'),
  ('www')
on conflict (slug) do nothing;
delete from public.reserved_slugs where slug not in ('admin', 'administrador', 'ajuda', 'api', 'app', 'assets', 'auth', 'billing', 'blog', 'checkout', 'conta', 'contacto', 'contactos', 'contas', 'cookies', 'dashboard', 'definicoes', 'demo', 'email', 'entrar', 'exemplo', 'faq', 'favicon', 'health', 'icon', 'legal', 'login', 'logout', 'mail', 'modelos', 'montra', 'null', 'pagamentos', 'painel', 'perfil', 'perguntas', 'planos', 'precos', 'privacidade', 'public', 'recuperar-palavra-passe', 'redefinir-palavra-passe', 'registar', 'register', 'robots', 'root', 'settings', 'signin', 'signup', 'sitemap', 'sobre', 'static', 'status', 'stripe', 'supabase', 'suporte', 'termos', 'test', 'teste', 'undefined', 'vercel', 'www');

commit;
