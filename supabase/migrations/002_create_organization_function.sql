-- Drop and recreate the function to ensure the search_path is applied
drop function if exists public.create_organization_with_owner(text, text, uuid, text, text);

create or replace function public.create_organization_with_owner(
  p_legal_name text,
  p_party_slug text,
  p_user_id    uuid,
  p_trade_name text default null,
  p_notes      text default null
)
returns table (
  party_id    uuid,
  legal_name  text,
  trade_name  text,
  notes       text,
  created_at  timestamp,
  party_slug  text,
  role_slug   text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_party_id uuid;
  v_role_id  uuid;
begin
  -- Create PARTY (ORGANIZATION)
  insert into public.party (kind, slug)
  values ('ORGANIZATION'::public."PartyKind", p_party_slug)
  returning id into v_party_id;

  -- Create ORGANIZATION
  insert into public.organizations (party_id, legal_name, trade_name, notes)
  values (v_party_id, p_legal_name, p_trade_name, p_notes);

  -- Create OWNER role (unique per org by (organization_party_id, slug))
  insert into public.organization_roles (
    organization_party_id, slug, name, description, is_system
  )
  values (v_party_id, 'owner', 'Owner', 'Full access to the organization', true)
  returning id into v_role_id;

  -- Create membership as OWNER (scope all locations)
  insert into public.user_organization_memberships (
    user_id, organization_party_id, organization_role_id, location_scope_all
  )
  values (p_user_id, v_party_id, v_role_id, true);

  -- Return row + role slug (helps map to OrganizationOut)
  return query
  select
    o.party_id,
    o.legal_name,
    o.trade_name,
    o.notes,
    o.created_at,
    p.slug as party_slug,
    'owner'::text as role_slug
  from public.organizations o
  join public.party p on p.id = o.party_id
  where o.party_id = v_party_id;
end;
$$;