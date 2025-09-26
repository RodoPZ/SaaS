-- Enable once (safe to re-run)
create extension if not exists pgcrypto;

-- Drop old triggers/functions if present (idempotent)
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_email_updated on auth.users;
drop function if exists public.handle_new_auth_user();
drop function if exists public.sync_user_email_from_auth();
drop function if exists public._slugify_from_auth(text, uuid);

-- Helper: build a base slug from email/uid (immutable, safe search_path)
create or replace function public._slugify_from_auth(email text, uid uuid)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when email is not null and email <> '' then
      lower(regexp_replace(split_part(email,'@',1), '[^a-z0-9]+', '-', 'g'))
    else
      'user-' || substr(uid::text, 8)
  end
$$;

-- Minimal log table to verify the trigger fires
create table if not exists public.trigger_logs (
  id bigserial primary key,
  happened_at timestamptz default now(),
  note text,
  auth_user_id uuid,
  auth_email text
);

-- Trigger function: on new auth.users, create PARTY(PERSON) + PERSONS + USERS (with duplicated email)
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_party_id uuid := gen_random_uuid();
  v_base_handle text := public._slugify_from_auth(NEW.email, NEW.id);
  v_unique_slug text := v_base_handle || '-' || substr(NEW.id::text, 1, 8);
begin
  -- Log fire
  insert into public.trigger_logs (note, auth_user_id, auth_email)
  values ('fired on auth.users insert', NEW.id, NEW.email);

  -- PARTY (PERSON) with slug
  insert into public.party (id, kind, slug, created_at, updated_at)
  values (v_party_id, 'PERSON'::public."PartyKind", v_unique_slug, now(), now())
  on conflict (id) do nothing;

  -- USERS (duplicate email from auth.users)
  insert into public.users (
    id,
    email,
    can_create_organizations,
    is_super_admin,
    party_id,
    created_at,
    updated_at
  )
  values (
    NEW.id,
    NEW.email,
    true,
    false,
    v_party_id,
    now(),
    now()
  )
  on conflict (id) do nothing;

  -- PERSONS shell row
  insert into public.persons (party_id)
  values (v_party_id)
  on conflict (party_id) do nothing;

  return NEW;
end;
$$;

-- AFTER INSERT trigger on auth.users
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_auth_user();

-- Keep public.users.email in sync if auth.users.email changes
create or replace function public.sync_user_email_from_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and (NEW.email is distinct from OLD.email) then
    update public.users
       set email = NEW.email,
           updated_at = now()
     where id = NEW.id;
  end if;
  return NEW;
end;
$$;

create trigger on_auth_user_email_updated
after update of email on auth.users
for each row
execute function public.sync_user_email_from_auth();