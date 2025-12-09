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
