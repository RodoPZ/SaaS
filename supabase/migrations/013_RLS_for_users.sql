-- ============================================================
-- USERS: enable & force RLS
-- ============================================================
alter table public.users enable row level security;
alter table public.users force row level security;

-- Ensure RLS is on (safe to re-run)
alter table public.party enable row level security;
alter table public.party force row level security;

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
grant execute on function public.can_read_user_in_shared_location(uuid, uuid, uuid) to authenticated;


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
  users.id = auth.uid()
  or public.is_super_admin_of_user(auth.uid(), users.id)
  or exists (
    select 1
    from public.user_organization_memberships m_target
    where m_target.user_id = users.id
      and public.can_read_user_in_shared_location(auth.uid(), users.id, m_target.organization_party_id)
  )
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
-- USERS: UPDATE
-- - personalized user: can update own row
-- - super admin: can update any user who shares at least one org
-- (same predicate for USING and WITH CHECK so post-update remains valid)
-- ============================================================
drop policy if exists "users.update.self_or_superadmin_shared_org" on public.users;
create policy "users.update.self_or_superadmin_shared_org"
on public.users
for update
using (
  users.id = auth.uid()
  or public.is_super_admin_of_user(auth.uid(), users.id)
)
with check (
  users.id = auth.uid()
  or public.is_super_admin_of_user(auth.uid(), users.id)
);

-- ============================================================
-- Tight privileges (RLS still applies)
-- ============================================================
revoke all on public.users from authenticated;
grant select, update on public.users to authenticated;
grant select, insert, update, delete on public.users to service_role;
