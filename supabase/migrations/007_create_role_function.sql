-- RPC function to assign permissions to a user for a specific location
-- Handles both system roles and custom role creation

CREATE OR REPLACE FUNCTION create_role(
  p_user_id uuid,
  p_location_id uuid,
  p_role_id uuid DEFAULT NULL,
  p_name text DEFAULT NULL,
  p_permission_ids uuid[] DEFAULT NULL,
  p_allow_duplicate boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_organization_party_id uuid;
  v_location_party_id uuid;
  v_membership_id uuid;
  v_role_id uuid;
  v_new_role_id uuid;
  v_existing_role_id uuid;
  v_sorted_permission_ids uuid[];
  v_result jsonb;
BEGIN
  -- Find the organization and location
  SELECT l.organization_party_id, l.party_id
  INTO v_organization_party_id, v_location_party_id
  FROM locations l
  WHERE l.party_id = p_location_id;

	IF v_organization_party_id IS NULL THEN
		RAISE EXCEPTION USING ERRCODE = 'NF001', MESSAGE = 'LOCATION_NOT_FOUND';
	END IF;

  -- Ensure user has membership in the organization
  SELECT id INTO v_membership_id
  FROM user_organization_memberships
  WHERE user_id = p_user_id AND organization_party_id = v_organization_party_id;

	IF v_membership_id IS NULL THEN
		RAISE EXCEPTION USING ERRCODE = 'FB001', MESSAGE = 'NOT_IN_ORG';
	END IF;

  -- Handle role assignment
  IF p_role_id IS NOT NULL THEN
    -- Use the provided role ID directly
    v_role_id := p_role_id;

  ELSIF p_name IS NOT NULL AND p_permission_ids IS NOT NULL THEN
    IF NOT p_allow_duplicate THEN
      -- Check if a role with the exact same permissions already exists in the organization or as a system role
      SELECT array_agg(pid ORDER BY pid)
      INTO v_sorted_permission_ids
      FROM unnest(p_permission_ids) AS pid;

      SELECT r.id
      INTO v_existing_role_id
      FROM roles r
      WHERE (r.organization_party_id = v_organization_party_id OR r.organization_party_id IS NULL)
        AND COALESCE(
          (SELECT array_agg(rp.permission_id ORDER BY rp.permission_id)
           FROM role_permissions rp
           WHERE rp.role_id = r.id),
          ARRAY[]::uuid[]
        ) = COALESCE(v_sorted_permission_ids, ARRAY[]::uuid[])
      LIMIT 1;

      IF v_existing_role_id IS NOT NULL THEN
        RAISE EXCEPTION USING ERRCODE = 'CE001',
					MESSAGE = v_existing_role_id;
      END IF;
    END IF;

    -- Create custom role
    INSERT INTO roles (organization_party_id, slug, name, is_system)
    VALUES (
      v_organization_party_id,
      lower(regexp_replace(trim(p_name), '[^a-zA-Z0-9]+', '-', 'g')),
      trim(p_name),
      false
    )
    RETURNING id INTO v_new_role_id;

    -- Assign permissions to the custom role
    INSERT INTO role_permissions (role_id, permission_id)
    SELECT v_new_role_id, unnest(p_permission_ids);

    v_role_id := v_new_role_id;

  ELSE
    RAISE EXCEPTION 'Either role_id or (name and permission_ids) must be provided';
  END IF;

  -- Assign role to user for this location
  INSERT INTO user_location_assignments (membership_id, location_id, role_id)
  VALUES (v_membership_id, v_location_party_id, v_role_id)
  ON CONFLICT (membership_id, location_id)
  DO UPDATE SET
    role_id = EXCLUDED.role_id,
    updated_at = now();

  -- Return result
  RETURN jsonb_build_object(
    'membership_id', v_membership_id,
    'location_id', v_location_party_id,
    'role_id', v_role_id,
    'name', p_name,
    'custom_role_created', CASE WHEN v_new_role_id IS NOT NULL THEN true ELSE false END
  );
END;
$$;
