-- ============================================================
-- Enable RLS for locations
-- ============================================================
alter table public.locations enable row level security;

-- ============================================================
-- Helper function: does user have a role at this location that grants a specific permission?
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
    -- ✅ Super admins always pass if they belong to the org of this location
    exists (
      select 1
      from public.users u
      join public.user_organization_memberships m
        on m.user_id = u.id
      join public.locations l
        on l.organization_party_id = m.organization_party_id
      where u.id = p_user
        and u.is_super_admin = true
        and l.party_id = p_location
    )
    or
    -- ✅ Regular users: must have a role that grants the given permission slug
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
-- SELECT POLICY
-- ============================================================
drop policy if exists "locations.select.if_role_has_location.read" on public.locations;

create policy "locations.select.if_role_has_location.read"
on public.locations
for select
using (
  public.has_location_permission(auth.uid(), locations.party_id, 'location.read')
);


-- ============================================================
-- UPDATE POLICY
-- ============================================================
drop policy if exists "locations.update.if_admin_or_super_admin" on public.locations;

create policy "locations.update.if_admin_or_super_admin"
on public.locations
for update
using (
  -- ✅ super admins with org membership
  exists (
    select 1
    from public.users u
    join public.user_organization_memberships m
      on m.user_id = u.id
      and m.organization_party_id = locations.organization_party_id
    where u.id = auth.uid()
      and u.is_super_admin = true
  )
  or
  -- ✅ admins with write permission on that location
  public.has_location_permission(auth.uid(), locations.party_id, 'location.write')
)
with check (
  -- same logic applies to new values after update
  exists (
    select 1
    from public.users u
    join public.user_organization_memberships m
      on m.user_id = u.id
      and m.organization_party_id = locations.organization_party_id
    where u.id = auth.uid()
      and u.is_super_admin = true
  )
  or
  public.has_location_permission(auth.uid(), locations.party_id, 'location.write')
);


-- ============================================================
-- INSERT POLICY (create)
-- ============================================================
drop policy if exists "locations.insert.only_super_admins_in_org" on public.locations;

create policy "locations.insert.only_super_admins_in_org"
on public.locations
for insert
with check (
  exists (
    select 1
    from public.users u
    join public.user_organization_memberships m
      on m.user_id = u.id
    where u.id = auth.uid()
      and u.is_super_admin = true
      and m.organization_party_id = locations.organization_party_id
  )
);


-- ============================================================
-- DELETE POLICY
-- ============================================================
drop policy if exists "locations.delete.only_super_admin_in_org" on public.locations;

create policy "locations.delete.only_super_admin_in_org"
on public.locations
for delete
using (
  exists (
    select 1
    from public.users u
    join public.user_organization_memberships m
      on m.user_id = u.id
      and m.organization_party_id = locations.organization_party_id
    where u.id = auth.uid()
      and u.is_super_admin = true
  )
);

-- ============================================================
-- Optional Grants
-- ============================================================
grant select, insert, update, delete on public.locations to authenticated;