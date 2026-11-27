-- ============================================================================
-- 0002 · Funções e gatilhos
-- ============================================================================
-- Todas as funções usam `set search_path = ''` (e nomes totalmente qualificados)
-- para não poderem ser enganadas por objetos com o mesmo nome noutro schema.
-- Funções `security definer` correm com os privilégios de quem as criou, por
-- isso são curtas e só fazem o estritamente necessário.
-- As permissões de execução são definidas em 0003.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.plans             for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.templates         for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.profiles          for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.subscriptions     for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.businesses        for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.business_pages    for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.business_services for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.business_images   for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Novo utilizador: cria o perfil e a subscrição do plano gratuito
-- ---------------------------------------------------------------------------
-- raw_user_meta_data é escrito pelo próprio utilizador no registo, por isso só
-- se usa o nome de apresentação (truncado). Nunca se usa para planos ou permissões.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80), ''));

  -- Se a configuração ainda não foi carregada (npm run db:config) o registo não falha:
  -- sem subscrição, o sistema trata o utilizador como plano gratuito.
  insert into public.subscriptions (user_id, plan_id, status, provider)
  select new.id, 'free', 'active', 'manual'
  where exists (select 1 from public.plans where id = 'free');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Páginas: endereços reservados e data de publicação
-- ---------------------------------------------------------------------------
create function public.business_pages_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.slug is not null
     and exists (select 1 from public.reserved_slugs r where r.slug = new.slug) then
    raise exception 'O endereço "%" está reservado.', new.slug using errcode = '23514';
  end if;

  -- published_at é gerido aqui; o utilizador não tem permissão para o escrever.
  if new.status = 'published' then
    if tg_op = 'INSERT' or old.status is distinct from 'published' then
      new.published_at := now();
    else
      new.published_at := old.published_at;
    end if;
  else
    new.published_at := null;
  end if;

  return new;
end;
$$;

create trigger business_pages_guard
  before insert or update on public.business_pages
  for each row execute function public.business_pages_guard();

-- ---------------------------------------------------------------------------
-- Imagens: o ficheiro tem de estar na pasta do próprio negócio
-- ---------------------------------------------------------------------------
-- Impede que alguém registe uma imagem a apontar para ficheiros de outro negócio.
create function public.business_images_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prefix text := new.business_id::text || '/';
begin
  if not exists (select 1 from public.businesses where id = new.business_id) then
    raise exception 'Negócio inexistente.' using errcode = '23503';
  end if;

  if left(new.storage_path, length(v_prefix)) <> v_prefix then
    raise exception 'O ficheiro tem de estar na pasta do negócio.' using errcode = '23514';
  end if;
  if new.thumb_path is not null and left(new.thumb_path, length(v_prefix)) <> v_prefix then
    raise exception 'A miniatura tem de estar na pasta do negócio.' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger business_images_guard
  before insert or update of business_id, storage_path, thumb_path on public.business_images
  for each row execute function public.business_images_guard();

-- ---------------------------------------------------------------------------
-- Limites do plano de um utilizador (uso interno)
-- ---------------------------------------------------------------------------
-- Devolve os limites da subscrição viva; sem subscrição, os do plano gratuito;
-- sem plano gratuito carregado, '{}' (tudo a 0/false: falha de forma segura).
create function public.owner_plan_limits(p_user_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.limits
       from public.subscriptions s
       join public.plans p on p.id = s.plan_id
      where s.user_id = p_user_id
        and s.status in ('active', 'trialing', 'past_due')
      limit 1),
    (select p.limits from public.plans p where p.id = 'free'),
    '{}'::jsonb
  );
$$;

-- ---------------------------------------------------------------------------
-- Dados PÚBLICOS de uma página publicada
-- ---------------------------------------------------------------------------
-- É o único caminho de leitura anónima: devolve só o que pode ser visto por
-- visitantes (respeita os campos escondidos, nunca expõe ids de utilizador nem
-- páginas por publicar) e calcula no servidor se a marca da plataforma aparece.
create function public.get_public_page(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'slug',            p.slug,
    'templateId',      p.template_id,
    'layoutVariant',   p.layout_variant,
    'primaryColor',    p.primary_color,
    'secondaryColor',  p.secondary_color,
    'sections',        p.sections,
    'showContactForm', p.show_contact_form,
    'showPlatformBrand',
      not coalesce((public.owner_plan_limits(b.owner_id) ->> 'removeBranding')::boolean, false),
    'business', jsonb_build_object(
      'name',         b.name,
      'category',     b.category,
      'tagline',      case when 'tagline'       = any (b.hidden_fields) then null else b.tagline end,
      'description',  case when 'description'   = any (b.hidden_fields) then null else b.description end,
      'story',        case when 'story'         = any (b.hidden_fields) then null else b.story end,
      'address',      case when 'address'       = any (b.hidden_fields) then null else b.address end,
      'postalCode',   case when 'postal_code'   = any (b.hidden_fields) then null else b.postal_code end,
      'city',         case when 'city'          = any (b.hidden_fields) then null else b.city end,
      'phone',        case when 'phone'         = any (b.hidden_fields) then null else b.phone end,
      'whatsapp',     case when 'whatsapp'      = any (b.hidden_fields) then null else b.whatsapp end,
      'email',        case when 'email'         = any (b.hidden_fields) then null else b.email end,
      'instagram',    case when 'instagram'     = any (b.hidden_fields) then null else b.instagram end,
      'facebook',     case when 'facebook'      = any (b.hidden_fields) then null else b.facebook end,
      'tiktok',       case when 'tiktok'        = any (b.hidden_fields) then null else b.tiktok end,
      'linkedin',     case when 'linkedin'      = any (b.hidden_fields) then null else b.linkedin end,
      'openingHours', case when 'opening_hours' = any (b.hidden_fields) then null else b.opening_hours end
    ),
    'services',
      case when 'services' = any (b.hidden_fields) then '[]'::jsonb
      else coalesce((
        select jsonb_agg(
                 jsonb_build_object('name', s.name, 'description', s.description, 'price', s.price_text)
                 order by s.sort_order, s.created_at)
          from public.business_services s
         where s.business_id = b.id
      ), '[]'::jsonb)
      end,
    'images', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'path', i.storage_path, 'thumbPath', i.thumb_path, 'alt', i.alt_text,
                 'width', i.width, 'height', i.height, 'isPrimary', i.is_primary)
               order by i.is_primary desc, i.sort_order, i.created_at)
        from public.business_images i
       where i.business_id = b.id
    ), '[]'::jsonb)
  )
  from public.business_pages p
  join public.businesses b on b.id = p.business_id
  where p.slug = p_slug
    and p.status = 'published';
$$;
