-- ============================================================================
-- Automatic created_at / updated_at setup
-- ============================================================================

-- Drop function to ensure clean recreation
drop function if exists public.set_updated_at();

-- 1) Reusable trigger function to bump updated_at on every UPDATE
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 2) Ensure DEFAULT now() on created_at / updated_at wherever those columns exist
do $$
declare
  rec record;
begin
  -- created_at
  for rec in
    select table_schema, table_name
    from information_schema.columns
    where table_schema = 'public'
      and column_name = 'created_at'
      and (column_default is null or column_default !~* 'now\(\)')
  loop
    execute format('alter table %I.%I alter column created_at set default now();',
                   rec.table_schema, rec.table_name);
  end loop;

  -- updated_at
  for rec in
    select table_schema, table_name
    from information_schema.columns
    where table_schema = 'public'
      and column_name = 'updated_at'
      and (column_default is null or column_default !~* 'now\(\)')
  loop
    execute format('alter table %I.%I alter column updated_at set default now();',
                   rec.table_schema, rec.table_name);
  end loop;
end
$$;

-- 3) Attach BEFORE UPDATE trigger to all public tables that have an updated_at column
do $$
declare
  rec record;
  trig_name text;
  exists_trigger boolean;
begin
  for rec in
    select table_schema, table_name
    from information_schema.columns
    where table_schema = 'public'
      and column_name = 'updated_at'
  loop
    trig_name := format('set_updated_at_%s', rec.table_name);

    select exists (
      select 1
      from pg_trigger t
      join pg_class c on c.oid = t.tgrelid
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = rec.table_schema
        and c.relname = rec.table_name
        and t.tgname = trig_name
    ) into exists_trigger;

    if not exists_trigger then
      execute format(
        'create trigger %I
           before update on %I.%I
           for each row
           execute function public.set_updated_at();',
        trig_name, rec.table_schema, rec.table_name
      );
    end if;
  end loop;
end
$$;