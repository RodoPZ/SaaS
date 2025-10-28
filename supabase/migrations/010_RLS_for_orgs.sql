-- Ensure RLS is on (safe to re-run)
alter table public.party enable row level security;
alter table public.party force row level security;

-- Replace any previous ORGANIZATION read policy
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