-- ============================================================
-- STUDIO REINO — Alerta de vencimentos (valores a receber)
-- Rode este arquivo UMA vez em: Supabase > SQL Editor > New query
-- (pode rodar de novo sem problema: ele não apaga nada)
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.recebimentos (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants(id) on delete cascade,
  job_id        uuid references public.jobs(id) on delete set null,   -- o orçamento de onde veio
  cliente_nome  text not null,
  descricao     text not null,                                         -- ex.: Festa de 15 anos da Julia
  data_evento   date,
  valor_total   numeric(12,2) not null default 0 check (valor_total >= 0),
  valor_falta   numeric(12,2) not null default 0 check (valor_falta >= 0), -- quanto faltava receber quando criou o alerta
  parcelas      jsonb not null default '[]'::jsonb,                    -- [{vencimento, valor}]
  pagamentos    jsonb not null default '[]'::jsonb,                    -- [{id, data, valor, transaction_id}]
  observacoes   text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists recebimentos_tenant_idx on public.recebimentos (tenant_id, data_evento);
-- um alerta por orçamento
create unique index if not exists recebimentos_job_unico on public.recebimentos (job_id) where job_id is not null;

alter table public.recebimentos enable row level security;

drop policy if exists recebimentos_tenant_select on public.recebimentos;
drop policy if exists recebimentos_tenant_insert on public.recebimentos;
drop policy if exists recebimentos_tenant_update on public.recebimentos;
drop policy if exists recebimentos_tenant_delete on public.recebimentos;

create policy recebimentos_tenant_select on public.recebimentos for select to authenticated
  using (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));
create policy recebimentos_tenant_insert on public.recebimentos for insert to authenticated
  with check (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));
create policy recebimentos_tenant_update on public.recebimentos for update to authenticated
  using (tenant_id in (select tenant_id from public.profiles where id = auth.uid()))
  with check (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));
create policy recebimentos_tenant_delete on public.recebimentos for delete to authenticated
  using (tenant_id in (select tenant_id from public.profiles where id = auth.uid()));

grant select, insert, update, delete on public.recebimentos to authenticated;
revoke all on public.recebimentos from anon;
