-- May Flowers: rodar uma vez no SQL Editor do Supabase.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

create table if not exists public.catalog (
  id int primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.catalog enable row level security;

grant select on public.catalog to anon, authenticated;
grant insert, update on public.catalog to authenticated;

create policy "catalogo: leitura publica" on public.catalog
  for select using (true);
create policy "catalogo: admin insere" on public.catalog
  for insert to authenticated with check (public.is_admin());
create policy "catalogo: admin altera" on public.catalog
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

create policy "fotos: admin envia" on storage.objects
  for insert to authenticated with check (bucket_id = 'produtos' and public.is_admin());

-- Depois de criar o usuário da May em Authentication > Users, rode
-- (trocando o e-mail):
-- insert into public.admins (user_id)
--   select id from auth.users where email = 'email-da-may@exemplo.com';
