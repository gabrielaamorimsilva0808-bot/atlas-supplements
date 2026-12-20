-- ATLAS SUPPLEMENTS: execute no SQL Editor do Supabase.
-- Antes de executar: crie o usuário administrador em Authentication > Users.
-- Substitua o e-mail abaixo pelo mesmo e-mail autorizado no arquivo .env.local.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  brand text,
  category text,
  image_url text,
  price numeric(10,2),
  old_price numeric(10,2),
  affiliate_url text not null,
  affiliate_store text,
  is_featured boolean not null default false,
  is_promotion boolean not null default false,
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  promotion_end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Produtos ativos visíveis publicamente" on public.products;
create policy "Produtos ativos visíveis publicamente"
on public.products for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Admin pode visualizar todos os produtos" on public.products;
create policy "Admin pode visualizar todos os produtos"
on public.products for select
to authenticated
using ((auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');

drop policy if exists "Admin pode inserir produtos" on public.products;
create policy "Admin pode inserir produtos"
on public.products for insert
to authenticated
with check ((auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');

drop policy if exists "Admin pode editar produtos" on public.products;
create policy "Admin pode editar produtos"
on public.products for update
to authenticated
using ((auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN')
with check ((auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');

drop policy if exists "Admin pode excluir produtos" on public.products;
create policy "Admin pode excluir produtos"
on public.products for delete
to authenticated
using ((auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Imagens dos produtos visíveis" on storage.objects;
create policy "Imagens dos produtos visíveis"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

drop policy if exists "Admin pode enviar imagens" on storage.objects;
create policy "Admin pode enviar imagens"
on storage.objects for insert
to authenticated
with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');

drop policy if exists "Admin pode atualizar imagens" on storage.objects;
create policy "Admin pode atualizar imagens"
on storage.objects for update
to authenticated
using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN')
with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');

drop policy if exists "Admin pode excluir imagens" on storage.objects;
create policy "Admin pode excluir imagens"
on storage.objects for delete
to authenticated
using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'SEU_EMAIL_ADMIN');
