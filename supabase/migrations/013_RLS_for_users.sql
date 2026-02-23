-- ============================================================
-- USERS: enable & force RLS
-- ============================================================
alter table public.users enable row level security;
alter table public.users force row level security;

-- Ensure RLS is on (safe to re-run)
alter table public.party enable row level security;
alter table public.party force row level security;

alter table public.persons enable row level security;
alter table public.persons force row level security;

alter table public.user_organization_memberships enable row level security;
alter table public.user_organization_memberships force row level security;


-- ============================================================
-- Helper: personalized read access for users in shared locations
-- - viewer and target share an org
-- - target has permissions at a location in that org
-- - viewer has user.read at that same location
-- ============================================================
create or replace function public.can_read_user_in_shared_location(
  p_viewer uuid,
  p_target uuid,
  p_org uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_organization_memberships m_viewer
    join public.user_organization_memberships m_target
      on m_target.organization_party_id = m_viewer.organization_party_id
    join public.user_location_assignments ula_target
      on ula_target.membership_id = m_target.id
    where m_viewer.user_id = p_viewer
      and m_target.user_id = p_target
      and m_viewer.organization_party_id = p_org
      and m_target.organization_party_id = p_org
      and exists (
        select 1
        from public.role_permissions rp_target
        where rp_target.role_id = ula_target.role_id
      )
      and public.has_location_permission(p_viewer, ula_target.location_id, 'user.read')
      and exists (
        select 1
        from public.users u_target
        where u_target.id = p_target
          and coalesce(u_target.is_super_admin, false) = false
      )
  );
$$;

drop function if exists public.can_read_user_in_shared_location(uuid, uuid);
revoke execute on function public.can_read_user_in_shared_location(uuid, uuid, uuid) from public;
grant execute on function public.can_read_user_in_shared_location(uuid, uuid, uuid) to authenticated;

-- ============================================================
-- Helper: personalized write access for users in shared locations
-- - viewer and target share an org
-- - target has permissions at a location in that org
-- - viewer has user.write at that same location
-- - personalized users cannot update super admins
-- ============================================================
create or replace function public.can_write_user_in_shared_location(
  p_viewer uuid,
  p_target uuid,
  p_org uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_organization_memberships m_viewer
    join public.user_organization_memberships m_target
      on m_target.organization_party_id = m_viewer.organization_party_id
    join public.user_location_assignments ula_target
      on ula_target.membership_id = m_target.id
    where m_viewer.user_id = p_viewer
      and m_target.user_id = p_target
      and m_viewer.organization_party_id = p_org
      and m_target.organization_party_id = p_org
      and exists (
        select 1
        from public.role_permissions rp_target
        where rp_target.role_id = ula_target.role_id
      )
      and public.has_location_permission(p_viewer, ula_target.location_id, 'user.write')
      and exists (
        select 1
        from public.users u_target
        where u_target.id = p_target
          and coalesce(u_target.is_super_admin, false) = false
      )
  );
$$;

drop function if exists public.can_write_user_in_shared_location(uuid, uuid);
revoke execute on function public.can_write_user_in_shared_location(uuid, uuid, uuid) from public;
grant execute on function public.can_write_user_in_shared_location(uuid, uuid, uuid) to authenticated;

-- ============================================================
-- Helpers: keep users/persons predicates aligned
-- ============================================================
create or replace function public.can_select_user_target(
  p_viewer uuid,
  p_target uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    p_target = p_viewer
    or public.is_super_admin_of_user(p_viewer, p_target)
    or exists (
      select 1
      from public.user_organization_memberships m_target
      where m_target.user_id = p_target
        and public.can_read_user_in_shared_location(p_viewer, p_target, m_target.organization_party_id)
    );
$$;

create or replace function public.can_update_user_target(
  p_viewer uuid,
  p_target uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    p_target = p_viewer
    or public.is_super_admin_of_user(p_viewer, p_target)
    or exists (
      select 1
      from public.user_organization_memberships m_target
      where m_target.user_id = p_target
        and public.can_write_user_in_shared_location(p_viewer, p_target, m_target.organization_party_id)
    );
$$;

revoke execute on function public.can_select_user_target(uuid, uuid) from public;
revoke execute on function public.can_update_user_target(uuid, uuid) from public;
grant execute on function public.can_select_user_target(uuid, uuid) to authenticated;
grant execute on function public.can_update_user_target(uuid, uuid) to authenticated;


-- ============================================================
-- USERS: SELECT
-- - personalized user: can read own row
-- - super admin: can read any user who shares at least one org
-- - personalized user: can read users in shared org/location when they have user.read
-- ============================================================
drop policy if exists "users.select.self_or_superadmin_shared_org" on public.users;
create policy "users.select.self_or_superadmin_shared_org"
on public.users
for select
using (
  public.can_select_user_target(auth.uid(), users.id)
);

-- Read PARTIES of kind PERSON:
-- - The user can read their own PERSON party row
-- - A super admin can read PERSON party rows of users who belong to any org the super admin belongs to
-- - A personalized user can read PERSON party rows via shared-location user.read access
drop policy if exists "party.select.person_self_or_superadmin_same_org" on public.party;

create policy "party.select.person_self_or_superadmin_same_org"
on public.party
for select
using (
  party.kind = 'PERSON'::"PartyKind"
  and (
    -- self: current user's party
    exists (
      select 1
      from public.users u_self
      where u_self.id = auth.uid()
        and u_self.party_id = party.id
    )
    or
    -- super admin in any org the target user belongs to
    exists (
      select 1
      from public.users u_target
      where u_target.party_id = party.id
        and public.is_super_admin_of_user(auth.uid(), u_target.id)
    )
    or
    -- personalized read via shared location rule
    exists (
      select 1
      from public.users u_target
      join public.user_organization_memberships m_target
        on m_target.user_id = u_target.id
      where u_target.party_id = party.id
        and public.can_read_user_in_shared_location(auth.uid(), u_target.id, m_target.organization_party_id)
    )
  )
);

drop policy if exists "uom.select.self_or_superadmin_same_org" on public.user_organization_memberships;

create policy "uom.select.self_or_superadmin_same_org"
on public.user_organization_memberships
for select
using (
  user_id = auth.uid()
  or
  public.is_super_admin_in_org(auth.uid(), user_organization_memberships.organization_party_id)
  or
  public.can_read_user_in_shared_location(
    auth.uid(),
    user_organization_memberships.user_id,
    user_organization_memberships.organization_party_id
  )
);

-- ============================================================
-- PERSONS: SELECT
-- - self
-- - super admin in shared org
-- - personalized read via shared-location user.read access
-- ============================================================
drop policy if exists "persons.select.self_or_superadmin_shared_org" on public.persons;
create policy "persons.select.self_or_superadmin_shared_org"
on public.persons
for select
using (
  exists (
    select 1
    from public.users u_target
    where u_target.party_id = persons.party_id
      and public.can_select_user_target(auth.uid(), u_target.id)
  )
);

-- ============================================================
-- USERS: UPDATE
-- - disabled for authenticated users (table is read-only via grants)
-- ============================================================
drop policy if exists "users.update.self_or_superadmin_shared_org" on public.users;

-- ============================================================
-- PERSONS: UPDATE (actual profile fields live here)
-- - self
-- - super admin in shared org
-- - personalized write via shared-location user.write access
-- ============================================================
drop policy if exists "persons.update.self_or_superadmin_shared_org" on public.persons;
create policy "persons.update.self_or_superadmin_shared_org"
on public.persons
for update
using (
  exists (
    select 1
    from public.users u_target
    where u_target.party_id = persons.party_id
      and public.can_update_user_target(auth.uid(), u_target.id)
  )
)
with check (
  exists (
    select 1
    from public.users u_target
    where u_target.party_id = persons.party_id
      and public.can_update_user_target(auth.uid(), u_target.id)
  )
);

-- ============================================================
-- Tight privileges (RLS still applies)
-- ============================================================
revoke all on public.users from authenticated;
grant select on public.users to authenticated;
revoke all on public.persons from authenticated;
grant select, update on public.persons to authenticated;
grant select, insert, update, delete on public.users to service_role;
grant select, insert, update, delete on public.persons to service_role;
