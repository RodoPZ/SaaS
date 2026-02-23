-- Create basic permissions for users and locations

INSERT INTO permissions (id, slug, resource, action, scope)
VALUES
	(gen_random_uuid(), 'user.read',     'users',     'read',  'LOCATION'),
	(gen_random_uuid(), 'user.write',    'users',     'write', 'LOCATION'),
	(gen_random_uuid(), 'location.read', 'locations', 'read',  'LOCATION'),
	(gen_random_uuid(), 'location.write','locations', 'write', 'LOCATION'),
	(gen_random_uuid(), 'product.read', 'products', 'read',  'LOCATION'),
	(gen_random_uuid(), 'product.write', 'products', 'write', 'LOCATION'),
	(gen_random_uuid(), 'category.read', 'categories', 'read',  'LOCATION'),
	(gen_random_uuid(), 'category.write', 'categories', 'write', 'LOCATION')
ON CONFLICT (slug) DO NOTHING;

insert into roles (organization_party_id, slug, name, is_system, created_at, updated_at)
values
  (null, 'admin', 'Admin', true, now(), now()),
  (null, 'read_only', 'Read Only', true, now(), now()),
	(null, 'custom', 'Custom', true, now(), now())
on conflict do nothing;
insert into role_permissions (role_id, permission_id, created_at)

select r.id, p.id, now()
from roles r
join permissions p on true
where r.organization_party_id is null
	and r.slug = 'admin'
on conflict do nothing;

insert into role_permissions (role_id, permission_id, created_at)
select r.id, p.id, now()
from roles r
join permissions p on p.action = 'read'
where r.organization_party_id is null
	and r.slug = 'read_only'
on conflict do nothing;

create or replace view v_assignable_roles as
select
  id,
  slug,
  name,
  is_system,
  organization_party_id,
	created_at,
	updated_at,
  case
    when is_system then
      case slug
				when 'custom' then 1
        when 'admin' then 2
        when 'read_only' then 3
        else 50
      end
    else 100 + row_number() over (
			partition by organization_party_id
			order by lower(name), slug, id
		)
  end as sort_key
from roles;