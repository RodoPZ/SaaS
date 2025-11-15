-- ============================================================
-- ORGANIZATIONS: enable & enforce RLS on party + organizations tables
-- Prevents super admins from reading organizations they're not members of
-- ============================================================

-- Ensure RLS is on (safe to re-run)
alter table public.party enable row level security;
alter table public.party force row level security;

alter table public.organizations enable row level security;
alter table public.organizations force row level security;

-- PARTY table: protect ORGANIZATION-kind rows (slugs)
drop policy if exists "party.select.organization_member_or_superadmin" on public.party;
drop policy if exists "party.select.organizations.related_only" on public.party;

create policy "party.select.organizations.related_only"
on public.party
for select
using (
  kind = 'ORGANIZATION'::"PartyKind"
  and exists (
    select 1
    from public.user_organization_memberships m
    where m.organization_party_id = party.id
      and m.user_id = auth.uid()
  )
);

-- ORGANIZATIONS table: protect organization details (legal_name, trade_name, etc.)
drop policy if exists "organizations.select.members_only" on public.organizations;
create policy "organizations.select.members_only"
on public.organizations
for select
using (
  exists (
    select 1
    from public.user_organization_memberships m
    where m.organization_party_id = organizations.party_id
      and m.user_id = auth.uid()
  )
);

-- Minimal grants (RLS still applies)
revoke all on public.organizations from authenticated;
grant select on public.organizations to authenticated;
grant select, insert, update, delete on public.organizations to service_role;