-- Enable RLS (if not enabled)
alter table public.locations enable row level security;

-- Helper: does user have a role at this location that grants a specific permission slug?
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
    -- super admins always pass
    exists (
      select 1
      from public.users u
      where u.id = p_user
        and u.is_super_admin = true
    )
    or
    -- user is assigned to the location AND their role grants the permission slug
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

-- RLS policy: allow SELECT on locations only if user has `location.read`
drop policy if exists "locations.select.if_role_has_location.read" on public.locations;
create policy "locations.select.if_role_has_location.read"
on public.locations
for select
using ( public.has_location_permission(auth.uid(), locations.party_id, 'location.read') );