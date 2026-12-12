-- ============================================================
-- STUDIOFLOW — Deixar só a conta lucasmcreative@gmail.com
-- Rode em: Supabase > SQL Editor > New query
--
-- São DUAS partes. Rode uma de cada vez:
--   PARTE 1 só CONFERE (não muda nada).
--   PARTE 2 APAGA as outras contas e todos os dados delas. NÃO TEM VOLTA.
-- ============================================================


-- ============================================================
-- PARTE 1 — CONFERIR (selecione só este bloco e clique em Run)
-- ============================================================
select
  (select count(*) from auth.users)                                                   as contas_no_total,
  (select count(*) from auth.users where lower(email) = 'lucasmcreative@gmail.com')   as sua_conta_encontrada,
  (select count(*) from auth.users where lower(email) <> 'lucasmcreative@gmail.com')  as contas_que_serao_apagadas,
  (select count(*) from public.tenants)                                               as estudios_no_total,
  (select t.status from public.tenants t
     join public.profiles p on p.tenant_id = t.id
     join auth.users u on u.id = p.id
    where lower(u.email) = 'lucasmcreative@gmail.com' limit 1)                        as situacao_do_seu_estudio;
-- O esperado: sua_conta_encontrada = 1.
-- Se vier 0, PARE: o e-mail não confere e a Parte 2 não vai rodar.


-- ============================================================
-- PARTE 2 — APAGAR (selecione só este bloco e clique em Run)
-- Tudo acontece de uma vez: se der qualquer erro no meio,
-- o banco desfaz tudo e nada é apagado.
-- ============================================================
do $$
declare
  v_user   uuid;
  v_tenant uuid;
  r        record;
  n        bigint;
  pendentes int;
  rodada   int := 0;
  total    bigint := 0;
begin
  -- 1) acha a sua conta e o seu estúdio
  select id into v_user from auth.users where lower(email) = 'lucasmcreative@gmail.com';
  if v_user is null then
    raise exception 'Conta lucasmcreative@gmail.com não encontrada. Nada foi apagado.';
  end if;

  select tenant_id into v_tenant from public.profiles where id = v_user;
  if v_tenant is null then
    raise exception 'Seu perfil não tem estúdio ligado. Nada foi apagado.';
  end if;

  -- 2) sua conta fica ativa para sempre (sem prazo de teste)
  update public.tenants set status = 'ativo', trial_ends_at = null where id = v_tenant;

  -- 3) apaga os dados dos outros estúdios em todas as tabelas que têm tenant_id.
  --    Repete em rodadas porque algumas tabelas dependem de outras (ex: pacotes -> trabalhos).
  loop
    rodada := rodada + 1;
    pendentes := 0;
    for r in
      select c.table_name
        from information_schema.columns c
        join information_schema.tables t
          on t.table_schema = c.table_schema and t.table_name = c.table_name and t.table_type = 'BASE TABLE'
       where c.table_schema = 'public' and c.column_name = 'tenant_id' and c.table_name <> 'tenants'
    loop
      begin
        execute format('delete from public.%I where tenant_id <> $1', r.table_name) using v_tenant;
        get diagnostics n = row_count;
        total := total + n;
      exception when foreign_key_violation then
        pendentes := pendentes + 1;   -- tenta de novo na próxima rodada
      end;
    end loop;
    exit when pendentes = 0;
    if rodada >= 10 then
      raise exception 'Algumas tabelas não puderam ser limpas (dependências). Nada foi apagado.';
    end if;
  end loop;

  -- 4) perfis, estúdios e logins das outras contas
  delete from public.profiles where id <> v_user;
  delete from public.tenants  where id <> v_tenant;
  delete from auth.users      where id <> v_user;

  raise notice 'Pronto: % linhas de dados de outros estúdios apagadas. Ficou só a sua conta.', total;
end $$;

-- Depois de rodar a Parte 2, rode a Parte 1 de novo:
-- deve mostrar contas_no_total = 1, contas_que_serao_apagadas = 0 e situacao_do_seu_estudio = ativo.
