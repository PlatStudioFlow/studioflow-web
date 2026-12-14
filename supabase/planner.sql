-- ============================================================
-- STUDIO REINO — Planner de conteúdo mensal
-- Rode este arquivo UMA vez em: Supabase > SQL Editor > New query
-- (pode rodar de novo sem problema: ele não apaga nada)
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.planners (
  id               uuid primary key default gen_random_uuid(),
  tenant_id        uuid not null references public.tenants(id) on delete cascade,
  client_id        uuid references public.clients(id) on delete set null,
  cliente_nome     text not null,                         -- nome que aparece no link
  mes              date not null,                         -- sempre o dia 1 do mês planejado
  nicho            text not null,
  posts_por_semana int  not null default 3 check (posts_por_semana between 1 and 7),
  observacoes      text,                                  -- só você vê (usado pela IA)
  recado           text,                                  -- aparece para o cliente no link
  itens            jsonb not null default '[]'::jsonb,    -- os conteúdos do mês
  publicado        boolean not null default false,        -- o link só abre quando estiver publicado
  token            uuid not null unique default gen_random_uuid(),  -- vai no link do cliente
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists planners_tenant_idx on public.planners (tenant_id, mes desc);

-- ---------- RLS: cada estúdio só enxerga os próprios planners ----------
alter table public.planners enable row level security;

drop policy if exists planners_tenant_select on public.planners;
drop policy if exists planners_tenant_insert on public.planners;
drop policy if exists planners_tenant_update on public.planners;
drop policy if exists planners_tenant_delete on public.planners;

create policy planners_tenant_select on public.planners for select to authenticated
  using (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));
create policy planners_tenant_insert on public.planners for insert to authenticated
  with check (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));
create policy planners_tenant_update on public.planners for update to authenticated
  using (tenant_id in (select tenant_id from public.profiles where id = auth.uid()))
  with check (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));
create policy planners_tenant_delete on public.planners for delete to authenticated
  using (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));

grant select, insert, update, delete on public.planners to authenticated;
revoke all on public.planners from anon;

-- O cliente NÃO tem acesso à tabela. Ele só lê o planner do próprio
-- link, e só se estiver publicado. As observações internas não vão.
drop function if exists public.planner_por_token(uuid);
create or replace function public.planner_por_token(p_token uuid)
returns table (cliente_nome text, mes date, nicho text, posts_por_semana int, recado text, itens jsonb, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.cliente_nome, p.mes, p.nicho, p.posts_por_semana, p.recado, p.itens, p.updated_at
    from planners p
   where p.token = p_token and p.publicado;
$$;

revoke all on function public.planner_por_token(uuid) from public;
grant execute on function public.planner_por_token(uuid) to anon, authenticated;
