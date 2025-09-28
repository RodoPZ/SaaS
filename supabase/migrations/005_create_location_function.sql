create or replace function public.create_location(
  p_org_party_id uuid,
  p_name text,
  p_kind "LocationKind" default 'STORE',
  p_code text default null,
  p_timezone text default null,
  p_is_public boolean default true,
  p_slug text default null
)
returns table (
  location_party_id uuid,
  organization_party_id uuid,
  name text,
  kind "LocationKind",
  code text,
  timezone text,
  slug text,
  created_at timestamp,
  is_public boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_party_id uuid := gen_random_uuid();
  v_slug text := coalesce(p_slug, regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g'));
begin
  -- Create party
  insert into party (id, kind, slug, created_at, updated_at)
  values (v_party_id, 'LOCATION'::"PartyKind", v_slug, now(), now());

  -- Create location
  insert into locations (
    party_id,
    organization_party_id,
    kind,
    name,
    code,
    timezone,
    is_public,
    created_at,
    updated_at
  )
  values (
    v_party_id,
    p_org_party_id,
    p_kind,
    p_name,
    p_code,
    p_timezone,
    p_is_public,
    now(),
    now()
  );

  -- Return inserted row
  return query
  select
    l.party_id,
    l.organization_party_id,
    l.name,
    l.kind,
    l.code,
    l.timezone,
    p.slug,
    l.created_at,
    l.is_public
  from locations l
  join party p on p.id = l.party_id
  where l.party_id = v_party_id;
end;
$$;
