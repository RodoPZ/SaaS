-- ============================================================
-- Helper: is p_admin a super admin in any org shared with p_target?
-- ============================================================
create or replace function public.is_super_admin_of_user(p_admin uuid, p_target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u_admin
    where u_admin.id = p_admin
      and u_admin.is_super_admin = true
      and exists (
        select 1
        from public.user_organization_memberships m_admin
        join public.user_organization_memberships m_target
          on m_target.organization_party_id = m_admin.organization_party_id
        where m_admin.user_id = p_admin
          and m_target.user_id = p_target
      )
  );
$$;

grant execute on function public.is_super_admin_of_user(uuid, uuid) to authenticated;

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
-- USERS: SELECT
-- - personalized user: can read own row
-- - super admin: can read any user who shares at least one org
-- ============================================================
drop policy if exists "users.select.self_or_superadmin_shared_org" on public.users;
create policy "users.select.self_or_superadmin_shared_org"
on public.users
for select
using (
  users.id = auth.uid()
  or public.is_super_admin_of_user(auth.uid(), users.id)
);

drop policy if exists "party.select.person_self_or_superadmin_same_org" on public.party;

-- Ensure RLS is on (safe to re-run)
alter table public.party enable row level security;
alter table public.party force row level security;

-- Read PARTIES of kind PERSON:
-- - The user can read their own PERSON party row
-- - A super admin can read PERSON party rows of users who belong to any org the super admin belongs to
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
      join public.user_organization_memberships m_target
        on m_target.user_id = u_target.id
      where u_target.party_id = party.id
        and public.is_super_admin_in_org(auth.uid(), m_target.organization_party_id)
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