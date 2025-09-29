-- Create basic permissions for users and locations

INSERT INTO permissions (id, slug, resource, action, scope)
VALUES
  (gen_random_uuid(), 'user.read',     'users',     'read',  'ORG'),
  (gen_random_uuid(), 'user.write',    'users',     'write', 'ORG'),
  (gen_random_uuid(), 'location.read', 'locations', 'read',  'LOCATION'),
  (gen_random_uuid(), 'location.write','locations', 'write', 'LOCATION')
ON CONFLICT (slug) DO NOTHING;