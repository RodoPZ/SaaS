-- ============================================================
-- Helper: is the user a super admin and a member of the org?
-- ============================================================
create or replace function public.is_super_admin_in_org(p_user uuid, p_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    join public.user_organization_memberships m
      on m.user_id = u.id
    where u.id = p_user
      and u.is_super_admin = true
      and m.organization_party_id = p_org
  );
$$;

grant execute on function public.is_super_admin_in_org(uuid, uuid) to authenticated;

-- ============================================================
-- Helper: does user have a role at this location that grants a permission?
-- (keeps super-admin pass-through as well)
-- ============================================================
create or replace function public.has_location_permission(
  p_user uuid,
  p_location uuid,
  p_perm_slug text
) returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    -- super admin in the org of this location
    public.is_super_admin_in_org(
      p_user,
      (select l.organization_party_id from public.locations l where l.party_id = p_location)
    )
    or
    -- user has a role at this location that grants the permission slug
    exists (
      select 1
      from public.user_organization_memberships m
      join public.user_location_assignments ula on ula.membership_id = m.id
      join public.roles r on r.id = ula.role_id
      join public.role_permissions rp on rp.role_id = r.id
      join public.permissions p on p.id = rp.permission_id
      where m.user_id = p_user
        and ula.location_id = p_location
        and p.slug = p_perm_slug
    );
$$;

grant execute on function public.has_location_permission(uuid, uuid, text) to authenticated;

-- ============================================================
-- LOCATIONS: enable & force RLS
-- ============================================================
alter table public.locations enable row level security;
alter table public.locations force row level security;
-- PARTY (LOCATION kind): enable & force RLS (safe to re-run)
alter table public.party enable row level security;
alter table public.party force row level security;
-- ============================================================
-- SELECT
-- - Super admin in org: can read any location in that org
-- - Personalized admin: can read a location only if they have location.read at that location
-- ============================================================
drop policy if exists "locations.select.read_rules" on public.locations;
create policy "locations.select.read_rules"
on public.locations
for select
using (
  public.is_super_admin_in_org(auth.uid(), locations.organization_party_id)
  or public.has_location_permission(auth.uid(), locations.party_id, 'location.read')
);	

drop policy if exists "party.select.location_read_rules" on public.party;
create policy "party.select.location_read_rules"
on public.party
for select
using (
  party.kind = 'LOCATION'::"PartyKind"
  and (
    -- super admin in the org that owns this location
    public.is_super_admin_in_org(
      auth.uid(),
      (select l.organization_party_id from public.locations l where l.party_id = party.id)
    )
    or
    -- personalized admin with location.read for this location
    public.has_location_permission(auth.uid(), party.id, 'location.read')
  )
);
-- ============================================================
-- UPDATE
-- - Super admin in org: can update any location in that org
-- - Personalized admin: can update a location only if they have location.write at that location
-- (mirror USING in WITH CHECK)
-- ============================================================
drop policy if exists "locations.update.write_rules" on public.locations;
create policy "locations.update.write_rules"
on public.locations
for update
using (
  public.is_super_admin_in_org(auth.uid(), locations.organization_party_id)
  or public.has_location_permission(auth.uid(), locations.party_id, 'location.write')
)
with check (
  public.is_super_admin_in_org(auth.uid(), locations.organization_party_id)
  or public.has_location_permission(auth.uid(), locations.party_id, 'location.write')
);

-- ============================================================
-- INSERT
-- - Only super admins in the target org can create locations
-- ============================================================
drop policy if exists "locations.insert.superadmin_only" on public.locations;
create policy "locations.insert.superadmin_only"
on public.locations
for insert
with check (
  public.is_super_admin_in_org(auth.uid(), locations.organization_party_id)
);

-- ============================================================
-- DELETE
-- - Only super admins in the org can delete locations
-- ============================================================
drop policy if exists "locations.delete.superadmin_only" on public.locations;
create policy "locations.delete.superadmin_only"
on public.locations
for delete
using (
  public.is_super_admin_in_org(auth.uid(), locations.organization_party_id)
);

-- ============================================================
-- Minimal grants (RLS still applies)
-- ============================================================
revoke all on public.locations from authenticated;
grant select, insert, update, delete on public.locations to authenticated;
grant select, insert, update, delete on public.locations to service_role;