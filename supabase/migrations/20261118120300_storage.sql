-- ============================================================================
-- 0004 · Armazenamento de imagens (Supabase Storage)
-- ============================================================================
-- Bucket público "business-images": as páginas publicadas mostram as imagens
-- diretamente pelo CDN. Cada negócio tem a sua pasta: <id do negócio>/<ficheiro>; só o dono do negócio escreve nela.
-- Só JPEG, PNG e WebP (SVG fica de fora de propósito: pode conter scripts).
-- Limite de 5 MB por ficheiro: o navegador reduz as imagens antes do envio (Fase 4).
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('business-images', 'business-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Nota: dentro da subconsulta, `name` seria a coluna de businesses; por isso usa-se `objects.name`.
-- A leitura pública faz-se pelo URL do CDN e não precisa de política.
-- As políticas abaixo permitem ao dono do negócio gerir (listar, enviar, substituir, apagar) a pasta do negócio.
create policy business_images_storage_select_own on storage.objects
  for select to authenticated
  using (bucket_id = 'business-images'
         and exists (select 1 from public.businesses b
                      where b.id::text = (storage.foldername(objects.name))[1]
                        and b.owner_id = (select auth.uid())));

create policy business_images_storage_insert_own on storage.objects
  for insert to authenticated
  with check (bucket_id = 'business-images'
              and exists (select 1 from public.businesses b
                           where b.id::text = (storage.foldername(objects.name))[1]
                             and b.owner_id = (select auth.uid())));

create policy business_images_storage_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'business-images'
         and exists (select 1 from public.businesses b
                      where b.id::text = (storage.foldername(objects.name))[1]
                        and b.owner_id = (select auth.uid())))
  with check (bucket_id = 'business-images'
              and exists (select 1 from public.businesses b
                           where b.id::text = (storage.foldername(objects.name))[1]
                             and b.owner_id = (select auth.uid())));

create policy business_images_storage_delete_own on storage.objects
  for delete to authenticated
  using (bucket_id = 'business-images'
         and exists (select 1 from public.businesses b
                      where b.id::text = (storage.foldername(objects.name))[1]
                        and b.owner_id = (select auth.uid())));
