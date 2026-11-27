-- ============================================================================
-- Testes de segurança da base de dados (pgTAP)
-- Correm com `supabase test db` (Supabase CLI) ou com scripts/test-db.sh (Postgres local).
-- Tudo acontece dentro de uma transação que termina em ROLLBACK: não deixa dados.
--
-- Utilizadores de teste:
--   Ana   aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa
--   Bruno bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb
-- ============================================================================
begin;
select no_plan();

-- ---------------------------------------------------------------------------
-- Preparação (como administrador)
-- ---------------------------------------------------------------------------
insert into public.plans (id, name, price_monthly_cents, limits, sort_order) values
  ('free',         'Gratuito',     0,   '{"removeBranding": false, "maxPhotos": 5}',  0),
  ('professional', 'Profissional', 699, '{"removeBranding": true,  "maxPhotos": 40}', 2)
on conflict (id) do nothing;
insert into public.templates (id, name, tier) values
  ('minimalista', 'Moderno e minimalista', 'free')
on conflict (id) do nothing;
insert into public.reserved_slugs (slug) values ('painel'), ('entrar') on conflict do nothing;
insert into storage.buckets (id, name, public) values ('outro-bucket', 'outro-bucket', true) on conflict do nothing;

insert into auth.users (id, email) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'ana@example.com'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'bruno@example.com');

-- Tabela temporária com ids que os utilizadores de teste não conseguem ler
create temp table _ids (ana_business uuid);
grant select, insert, update on _ids to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Registo: gatilho cria perfil e plano gratuito
-- ---------------------------------------------------------------------------
select is((select count(*) from public.profiles), 2::bigint, 'o registo cria um perfil por utilizador');
select is((select plan_id from public.subscriptions where user_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
          'free', 'novo utilizador começa no plano gratuito');

insert into auth.users (id, email, raw_user_meta_data)
values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'carlos@example.com',
        jsonb_build_object('display_name', '  ' || repeat('x', 200)));
select is((select length(display_name) from public.profiles where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'),
          80, 'o nome vindo dos metadados é aparado e truncado a 80 caracteres');
insert into auth.users (id, email, raw_user_meta_data)
values ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'ines@example.com', '{"plan_id": "professional", "role": "admin"}');
select is((select plan_id from public.subscriptions where user_id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'),
          'free', 'metadados do registo nunca escolhem o plano');

-- ---------------------------------------------------------------------------
-- Visitante anónimo
-- ---------------------------------------------------------------------------
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select throws_ok('select * from public.businesses',        '42501', null, 'anónimo não lê negócios');
select throws_ok('select * from public.business_pages',    '42501', null, 'anónimo não lê páginas diretamente');
select throws_ok('select * from public.business_services', '42501', null, 'anónimo não lê serviços');
select throws_ok('select * from public.business_images',   '42501', null, 'anónimo não lê imagens');
select throws_ok('select * from public.profiles',          '42501', null, 'anónimo não lê perfis');
select throws_ok('select * from public.subscriptions',     '42501', null, 'anónimo não lê subscrições');
select throws_ok('select * from public.page_analytics',    '42501', null, 'anónimo não lê estatísticas');
select throws_ok('select * from public.reserved_slugs',    '42501', null, 'anónimo não lê endereços reservados');
select is((select count(*) from public.plans), 2::bigint, 'anónimo lê os planos ativos');
select is((select count(*) from public.templates), 1::bigint, 'anónimo lê os modelos ativos');
select throws_ok($q$update public.plans set price_monthly_cents = 0$q$, '42501', null, 'anónimo não altera preços');
select throws_ok($q$insert into storage.objects (bucket_id, name) values ('business-images', 'x/y.webp')$q$,
                 '42501', null, 'anónimo não envia ficheiros');
select throws_ok($q$select public.owner_plan_limits('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')$q$,
                 '42501', null, 'anónimo não chama funções internas');

-- ---------------------------------------------------------------------------
-- Ana (utilizadora autenticada): cria e gere o seu negócio
-- ---------------------------------------------------------------------------
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}', true);

select lives_ok($q$insert into public.businesses (name, category, phone, hidden_fields)
                    values ('Barbearia da Ana', 'barbearias', '+351 912 345 678', array['phone'])$q$,
                'Ana cria um negócio (o dono é preenchido a partir da sessão)');
select is((select owner_id from public.businesses where name = 'Barbearia da Ana'),
          'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid, 'o dono do negócio é a Ana');
insert into _ids (ana_business) select id from public.businesses where name = 'Barbearia da Ana';

select throws_ok($q$update public.businesses set owner_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$q$,
                 '42501', null, 'o dono de um negócio não pode ser alterado');
select lives_ok($q$insert into public.business_pages (business_id, slug, template_id)
                    values ((select ana_business from _ids), 'barbearia-da-ana', 'minimalista')$q$,
                'Ana cria a página do seu negócio');
select lives_ok($q$insert into public.business_services (business_id, name, price_text)
                    values ((select ana_business from _ids), 'Corte', 'a partir de 12 €')$q$,
                'Ana adiciona um serviço');
select lives_ok($q$insert into public.business_images (business_id, storage_path, is_primary)
                    values ((select ana_business from _ids), (select ana_business::text from _ids) || '/foto-1.webp', true)$q$,
                'Ana regista uma imagem na pasta do negócio');
select throws_ok($q$insert into public.business_images (business_id, storage_path, is_primary)
                     values ((select ana_business from _ids), (select ana_business::text from _ids) || '/foto-2.webp', true)$q$,
                 '23505', null, 'só pode haver uma fotografia principal');
select throws_ok($q$insert into public.business_images (business_id, storage_path)
                     values ((select ana_business from _ids), '00000000-0000-4000-8000-000000000000/roubada.webp')$q$,
                 '23514', null, 'não se registam imagens fora da pasta do negócio');
select throws_ok($q$update public.business_pages set primary_color = 'red;background:url(x)'$q$,
                 '23514', null, 'cores só em hexadecimal (evita injeção de CSS)');
select throws_ok($q$update public.business_pages set slug = 'painel'$q$,
                 '23514', null, 'endereços reservados não podem ser usados');
select throws_ok($q$update public.business_pages set slug = 'Slug Inválido'$q$,
                 '23514', null, 'endereços só em minúsculas, números e hífens');
select throws_ok($q$update public.businesses set instagram = 'javascript:alert(1)'$q$,
                 '23514', null, 'ligações de redes sociais não aceitam javascript:');
select throws_ok($q$update public.businesses set hidden_fields = array['owner_id']$q$,
                 '23514', null, 'só se podem esconder campos conhecidos');
select throws_ok($q$update public.businesses set phone = '<script>'$q$,
                 '23514', null, 'telefone só aceita números e símbolos de telefone');
select throws_ok($q$update public.business_pages set slug = null, status = 'published'$q$,
                 '23514', null, 'não se publica sem endereço');
select lives_ok($q$update public.business_pages set status = 'published'$q$, 'Ana publica a página');
select isnt((select published_at from public.business_pages), null::timestamptz, 'a data de publicação é preenchida');
select throws_ok($q$update public.business_pages set published_at = now() - interval '1 year'$q$,
                 '42501', null, 'o utilizador não escreve a data de publicação');
select throws_ok($q$update public.business_pages set business_id = gen_random_uuid()$q$,
                 '42501', null, 'uma página não muda de negócio');

select is((select count(*) from public.profiles), 1::bigint, 'Ana só vê o seu perfil');
select lives_ok($q$update public.profiles set display_name = 'Ana'$q$, 'Ana altera o seu nome');
select throws_ok($q$update public.profiles set id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$q$,
                 '42501', null, 'o id do perfil não se altera');
select is((select count(*) from public.subscriptions), 1::bigint, 'Ana vê a sua subscrição');
select throws_ok($q$update public.subscriptions set plan_id = 'professional'$q$,
                 '42501', null, 'Ana não pode atribuir-se um plano');
select throws_ok($q$insert into public.subscriptions (user_id, plan_id) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'professional')$q$,
                 '42501', null, 'Ana não pode criar subscrições');
select throws_ok($q$delete from public.subscriptions$q$, '42501', null, 'Ana não pode apagar subscrições');
select throws_ok($q$insert into public.page_analytics (page_id, day, views) select id, current_date, 999999 from public.business_pages$q$,
                 '42501', null, 'ninguém escreve estatísticas diretamente');
select throws_ok($q$update public.plans set price_monthly_cents = 0$q$, '42501', null, 'utilizadores não alteram preços');
select throws_ok($q$insert into public.reserved_slugs (slug) values ('abc')$q$, '42501', null, 'utilizadores não alteram endereços reservados');

select lives_ok($q$insert into storage.objects (bucket_id, name)
                    values ('business-images', (select ana_business::text from _ids) || '/foto-1.webp')$q$,
                'Ana envia um ficheiro para a pasta do seu negócio');
select throws_ok($q$insert into storage.objects (bucket_id, name)
                     values ('business-images', '00000000-0000-4000-8000-000000000000/foto.webp')$q$,
                 '42501', null, 'Ana não envia para pastas de outros negócios');
select throws_ok($q$insert into storage.objects (bucket_id, name)
                     values ('outro-bucket', (select ana_business::text from _ids) || '/foto.webp')$q$,
                 '42501', null, 'as políticas aplicam-se só ao bucket de imagens');

-- ---------------------------------------------------------------------------
-- Bruno (outro utilizador): não toca nos dados da Ana
-- ---------------------------------------------------------------------------
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated"}', true);

select is((select count(*) from public.businesses), 0::bigint,        'Bruno não vê negócios da Ana');
select is((select count(*) from public.business_pages), 0::bigint,    'Bruno não vê páginas da Ana');
select is((select count(*) from public.business_services), 0::bigint, 'Bruno não vê serviços da Ana');
select is((select count(*) from public.business_images), 0::bigint,   'Bruno não vê imagens da Ana');
select is((select count(*) from public.profiles), 1::bigint,          'Bruno só vê o seu perfil');
select is((select count(*) from public.subscriptions), 1::bigint,     'Bruno só vê a sua subscrição');
select is((select count(*) from storage.objects), 0::bigint,          'Bruno não vê ficheiros da Ana');

select throws_ok($q$insert into public.businesses (owner_id, name, category)
                     values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Falso', 'outros')$q$,
                 '42501', null, 'Bruno não cria negócios em nome da Ana');
select is_empty($q$with u as (update public.businesses set name = 'Hackeado' returning 1) select 1 from u$q$, 'Bruno não altera negócios da Ana');
select is_empty($q$with d as (delete from public.businesses returning 1) select 1 from d$q$, 'Bruno não apaga negócios da Ana');
select is_empty($q$with u as (update public.business_pages set slug = 'hackeado' returning 1) select 1 from u$q$, 'Bruno não altera páginas da Ana');
select is_empty($q$with d as (delete from public.business_pages returning 1) select 1 from d$q$, 'Bruno não apaga páginas da Ana');
select throws_ok($q$insert into public.business_pages (business_id, slug, template_id)
                     values ((select ana_business from _ids), 'pagina-do-bruno', 'minimalista')$q$,
                 '42501', null, 'Bruno não cria páginas no negócio da Ana');
select throws_ok($q$insert into public.business_services (business_id, name)
                     values ((select ana_business from _ids), 'Serviço falso')$q$,
                 '42501', null, 'Bruno não cria serviços no negócio da Ana');
select throws_ok($q$insert into public.business_images (business_id, storage_path)
                     values ((select ana_business from _ids), (select ana_business::text from _ids) || '/falsa.webp')$q$,
                 '42501', null, 'Bruno não regista imagens no negócio da Ana');
select throws_ok($q$insert into storage.objects (bucket_id, name)
                     values ('business-images', (select ana_business::text from _ids) || '/bruno.webp')$q$,
                 '42501', null, 'Bruno não envia ficheiros para a pasta da Ana');
select is_empty($q$with d as (delete from storage.objects returning 1) select 1 from d$q$, 'Bruno não apaga ficheiros da Ana');
select throws_ok($q$update public.subscriptions set plan_id = 'professional'$q$,
                 '42501', null, 'Bruno não pode atribuir-se um plano');
select lives_ok($q$insert into public.businesses (name, category) values ('Café do Bruno', 'restaurantes-cafes')$q$,
                'Bruno cria o seu próprio negócio');
select is((select count(*) from public.businesses), 1::bigint, 'Bruno vê apenas o seu negócio');

-- ---------------------------------------------------------------------------
-- Páginas públicas: só através de get_public_page()
-- ---------------------------------------------------------------------------
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}', true);
insert into public.businesses (name, category) values ('Ana Rascunho', 'outros');
insert into public.business_pages (business_id, slug, template_id)
  select id, 'rascunho-ana', 'minimalista' from public.businesses where name = 'Ana Rascunho';

reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select is(public.get_public_page('rascunho-ana'), null::jsonb, 'páginas por publicar não são públicas');
select is(public.get_public_page('nao-existe'), null::jsonb, 'endereços inexistentes devolvem nada');
select isnt(public.get_public_page('barbearia-da-ana'), null::jsonb, 'páginas publicadas são públicas');
select is(public.get_public_page('barbearia-da-ana') -> 'business' ->> 'name', 'Barbearia da Ana', 'o nome é público');
select is(public.get_public_page('barbearia-da-ana') -> 'business' ->> 'phone', null, 'campos escondidos não são expostos');
select is(jsonb_array_length(public.get_public_page('barbearia-da-ana') -> 'services'), 1, 'serviços visíveis aparecem');
select is(jsonb_array_length(public.get_public_page('barbearia-da-ana') -> 'images'), 1, 'imagens aparecem');
select is(position('aaaaaaaa-aaaa-4aaa' in public.get_public_page('barbearia-da-ana')::text), 0,
          'o resultado público nunca contém ids de utilizadores');
select is((public.get_public_page('barbearia-da-ana') ->> 'showPlatformBrand')::boolean, true,
          'plano gratuito mostra a marca da plataforma');

reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}', true);
update public.businesses set hidden_fields = array['phone', 'services'] where name = 'Barbearia da Ana';
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is(jsonb_array_length(public.get_public_page('barbearia-da-ana') -> 'services'), 0, 'serviços escondidos não aparecem');

reset role;
update public.subscriptions set plan_id = 'professional' where user_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((public.get_public_page('barbearia-da-ana') ->> 'showPlatformBrand')::boolean, false,
          'o plano Profissional remove a marca (decidido no servidor)');

-- ---------------------------------------------------------------------------
-- Falha segura
-- ---------------------------------------------------------------------------
reset role;
delete from public.subscriptions where user_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
select is(public.owner_plan_limits('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') ->> 'maxPhotos', '5',
          'sem subscrição aplicam-se os limites do plano gratuito');
delete from public.subscriptions;
delete from public.plans where id = 'free';
insert into auth.users (id, email) values ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'diana@example.com');
select is((select count(*) from public.profiles where id = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'), 1::bigint,
          'o registo não falha se o plano gratuito ainda não foi carregado');
select is(public.owner_plan_limits('dddddddd-dddd-4ddd-8ddd-dddddddddddd'), '{}'::jsonb,
          'sem planos carregados os limites são vazios (tudo a 0/false)');

select * from finish();
rollback;
