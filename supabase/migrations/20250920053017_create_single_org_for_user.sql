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
  membership_id uuid,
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
  v_membership_id uuid;
  v_slug_base text := public._slugify_name(p_legal_name);
  v_slug text := coalesce(p_party_slug, v_slug_base || '-' || substr(p_user_id::text, 1, 8));
begin
  -- 1) PARTY (ORGANIZATION)
  insert into public.party (kind, slug, created_at, updated_at)
  values ('ORGANIZATION'::public."PartyKind", v_slug, now(), now())
  returning id into v_party_id;

  -- 2) ORGANIZATION
  insert into public.organizations (party_id, legal_name, trade_name, notes, created_at, updated_at)
  values (v_party_id, p_legal_name, p_trade_name, p_notes, now(), now());

  -- 3) MEMBERSHIP (role is not required)
  insert into public.user_organization_memberships (
    user_id, organization_party_id, location_scope_all, joined_at, created_at, updated_at
  )
  values (p_user_id, v_party_id, true, now(), now(), now())
  returning id into v_membership_id;

  -- 4) Return result
  return query
  select
    o.party_id,
    o.legal_name,
    o.trade_name,
    v_membership_id,
    o.created_at,
    p.slug
  from public.organizations o
  join public.party p on p.id = o.party_id
  where o.party_id = v_party_id;
end;
$$;