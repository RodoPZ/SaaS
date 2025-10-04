-- RPC function to assign permissions to a user for a specific location
-- Handles both system roles and custom role creation

CREATE OR REPLACE FUNCTION assign_user_location_permissions(
  p_user_id uuid,
  p_location_id uuid,
  p_role_id uuid DEFAULT NULL,
  p_create_custom boolean DEFAULT false,
  p_custom_role_name text DEFAULT NULL,
  p_permission_ids uuid[] DEFAULT NULL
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
  v_result jsonb;
BEGIN
  -- Find the organization and location
  SELECT l.organization_party_id, l.party_id
  INTO v_organization_party_id, v_location_party_id
  FROM locations l
  WHERE l.party_id = p_location_id;

  IF v_organization_party_id IS NULL THEN
    RAISE EXCEPTION 'Location with id % not found', p_location_id;
  END IF;

  -- Ensure user has membership in the organization
  SELECT id INTO v_membership_id
  FROM user_organization_memberships
  WHERE user_id = p_user_id AND organization_party_id = v_organization_party_id;

  IF v_membership_id IS NULL THEN
    RAISE EXCEPTION 'User is not a member of this organization';
  END IF;

  -- Handle role assignment
  IF p_create_custom AND p_custom_role_name IS NOT NULL AND p_permission_ids IS NOT NULL THEN
    -- Create custom role
    INSERT INTO roles (organization_party_id, slug, name, is_system)
    VALUES (
      v_organization_party_id,
      lower(regexp_replace(trim(p_custom_role_name), '[^a-zA-Z0-9]+', '-', 'g')),
      trim(p_custom_role_name),
      false
    )
    RETURNING id INTO v_new_role_id;

    -- Assign permissions to the custom role
    INSERT INTO role_permissions (role_id, permission_id)
    SELECT v_new_role_id, unnest(p_permission_ids);

    v_role_id := v_new_role_id;

  ELSIF p_role_id IS NOT NULL THEN
    -- Use the provided role ID directly
    v_role_id := p_role_id;

  ELSE
    RAISE EXCEPTION 'Either role_id or (create_custom with custom_role_name and permission_ids) must be provided';
  END IF;

  -- Assign role to user for this location
  INSERT INTO user_location_assignments (membership_id, location_id, role_id)
  VALUES (v_membership_id, v_location_party_id, v_role_id)
  ON CONFLICT (membership_id, location_id)
  DO UPDATE SET
    role_id = EXCLUDED.role_id,
    updated_at = now();

  -- Return result
  SELECT jsonb_build_object(
    'success', true,
    'membership_id', v_membership_id,
    'location_id', v_location_party_id,
    'role_id', v_role_id,
    'custom_role_created', p_create_custom
  ) INTO v_result;

  RETURN v_result;

EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;
