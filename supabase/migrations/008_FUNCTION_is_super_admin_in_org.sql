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