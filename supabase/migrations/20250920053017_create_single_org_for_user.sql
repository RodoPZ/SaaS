-- tiny helper to slugify a name (safe search_path)
create or replace function public._slugify_name(name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(lower(coalesce(name, 'org')), '[^a-z0-9]+', '-', 'g')
$$;

create or replace function public.create_single_org_for_user(
  p_user_id uuid,
  p_legal_name text,
  p_trade_name text default null,
  p_notes text default null,
  p_party_slug text default null
)
returns table (
  organization_party_id uuid,
  legal_name text,
  trade_name text,
  owner_role_id uuid,
  owner_role_slug text,
  created_at timestamp,
  party_slug text
)
language plpgsql
security definer
set search_path = ''
as $$
-- prefer table columns over variables for unqualified names
#variable_conflict use_column

declare
  v_party_id uuid;
  v_role_id uuid;
  v_slug_base text := public._slugify_name(p_legal_name);
  v_slug text := coalesce(p_party_slug, v_slug_base || '-' || substr(p_user_id::text, 1, 8));
  v_already_owner boolean;
begin
  -- 1) Enforce "one org per owner"
  select exists (
    select 1
    from public.user_organization_memberships m
    join public.organization_roles r on r.id = m.organization_role_id
    where m.user_id = p_user_id
      and r.slug = 'owner'
  ) into v_already_owner;

  if v_already_owner then
    raise exception 'User % already owns an organization', p_user_id
      using errcode = 'P0001';
  end if;

  -- 2) PARTY (ORGANIZATION)
  insert into public.party (kind, slug, created_at, updated_at)
  values ('ORGANIZATION'::public."PartyKind", v_slug, now(), now())
  returning id into v_party_id;

  -- 3) ORGANIZATION
  insert into public.organizations (party_id, legal_name, trade_name, notes, created_at, updated_at)
  values (v_party_id, p_legal_name, p_trade_name, p_notes, now(), now());

  -- 4) OWNER role (idempotent per org)
  insert into public.organization_roles (
    organization_party_id, slug, name, description, is_system, created_at, updated_at
  )
  values (v_party_id, 'owner', 'Owner', 'Full access to the organization', true, now(), now())
  on conflict (organization_party_id, slug) do update
    set updated_at = excluded.updated_at
  returning id into v_role_id;

  -- 5) Membership for user as OWNER
  insert into public.user_organization_memberships (
    user_id, organization_party_id, organization_role_id, location_scope_all, joined_at, created_at, updated_at
  )
  values (p_user_id, v_party_id, v_role_id, true, now(), now(), now());

  -- 6) Return result
  return query
  select
    o.party_id,
    o.legal_name,
    o.trade_name,
    v_role_id,
    'owner'::text,
    o.created_at,
    p.slug
  from public.organizations o
  join public.party p on p.id = o.party_id
  where o.party_id = v_party_id;
end;
$$;