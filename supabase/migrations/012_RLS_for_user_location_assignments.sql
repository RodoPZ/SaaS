-- ============================================================
-- USER_LOCATION_ASSIGNMENTS: enable & force RLS
-- ============================================================
alter table public.user_location_assignments enable row level security;
alter table public.user_location_assignments force row level security;

-- Helper predicate (inline in each policy):
--  - own row      -> membership.user_id = auth.uid()
--  - super admin  -> is_super_admin_in_org(auth.uid(), membership.organization_party_id)

-- ============================================================
-- SELECT: own assignments OR super admin in same org
-- ============================================================
drop policy if exists "ula.select.own_or_superadmin_same_org" on public.user_location_assignments;

create policy "ula.select.own_or_superadmin_same_org"
on public.user_location_assignments
for select
using (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and m.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and public.is_super_admin_in_org(auth.uid(), m.organization_party_id)
  )
);

-- ============================================================
-- INSERT: only for own membership OR super admin for that org
-- ============================================================
drop policy if exists "ula.insert.own_or_superadmin_same_org" on public.user_location_assignments;

create policy "ula.insert.own_or_superadmin_same_org"
on public.user_location_assignments
for insert
with check (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and m.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and public.is_super_admin_in_org(auth.uid(), m.organization_party_id)
  )
);

-- ============================================================
-- UPDATE: same rule as SELECT/INSERT
-- ============================================================
drop policy if exists "ula.update.own_or_superadmin_same_org" on public.user_location_assignments;

create policy "ula.update.own_or_superadmin_same_org"
on public.user_location_assignments
for update
using (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and m.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and public.is_super_admin_in_org(auth.uid(), m.organization_party_id)
  )
)
with check (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and m.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and public.is_super_admin_in_org(auth.uid(), m.organization_party_id)
  )
);

-- ============================================================
-- DELETE: same rule as UPDATE
-- ============================================================
drop policy if exists "ula.delete.own_or_superadmin_same_org" on public.user_location_assignments;

create policy "ula.delete.own_or_superadmin_same_org"
on public.user_location_assignments
for delete
using (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and m.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.user_organization_memberships m
    where m.id = user_location_assignments.membership_id
      and public.is_super_admin_in_org(auth.uid(), m.organization_party_id)
  )
);

-- ============================================================
-- Grants (RLS still applies)
-- ============================================================
revoke all on public.user_location_assignments from authenticated;
grant select, insert, update, delete on public.user_location_assignments to authenticated;
grant select, insert, update, delete on public.user_location_assignments to service_role;