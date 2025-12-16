// lib/dal/getRulesForUser.ts
import { createClient } from '@/lib/shared/supabase/server'
import { PERMISSION_MAP } from './permissionMap'
import type { Rule } from './types'

export type GetRulesForUserResult = {
	rules: Rule[]
	error: Error | null
}

export async function getRulesForUserSafe(locationId?: string): Promise<GetRulesForUserResult> {
	const supabase = await createClient()

	// 0) who am I?
	const { data: auth, error: authError } = await supabase.auth.getUser()
	if (authError) {
		return { rules: [], error: new Error('Failed to get auth user') }
	}

	if (!auth?.user) return { rules: [], error: null }
	const currentUser = auth.user

	// 1) super-admin gets everything
	const { data: userRow, error: userError } = await supabase
		.from('users')
		.select('is_super_admin')
		.eq('id', currentUser.id)
		.single()

	if (userError) {
		return { rules: [], error: new Error('Failed to get user') }
	}

	if (userRow?.is_super_admin) {
		return {
			rules: [{ action: 'manage', subject: 'all' }],
			error: null,
		}
	}

	// 2) no location → no rules (your simplified model is location-scoped)
	if (!locationId) {
		return { rules: [], error: null }
	}

	// 3) find THIS user's single assignment at this location
	const { data: assignment, error: assignmentError } = await supabase
		.from('user_location_assignments')
		.select(
			`
      role_id,
      membership:user_organization_memberships!inner (
        user_id
      )
    `
		)
		.eq('location_id', locationId)
		.eq('membership.user_id', currentUser.id)
		.maybeSingle()

	if (assignmentError) {
		return { rules: [], error: new Error('Failed to get assignment') }
	}

	if (!assignment?.role_id) {
		// user has no role at this location → no rules, not an error
		return { rules: [], error: null }
	}

	// 4) permissions for that one role
	const { data: rolePermissions, error: rolePermissionsError } = await supabase
		.from('role_permissions')
		.select('permission_id')
		.eq('role_id', assignment.role_id)

	if (rolePermissionsError) {
		return { rules: [], error: new Error('Failed to get role permissions') }
	}

	const permissionIds = (rolePermissions ?? []).map((rolePermission) => rolePermission.permission_id)
	if (permissionIds.length === 0) {
		return { rules: [], error: null }
	}

	const { data: permissions, error: permissionsError } = await supabase
		.from('permissions')
		.select('slug, scope')
		.in('id', permissionIds)

	if (permissionsError) {
		return { rules: [], error: new Error('Failed to get permissions') }
	}

	// 5) map to CASL rules (location-scoped only)
	const rules: Rule[] = []

	for (const permission of permissions ?? []) {
		const mapping = PERMISSION_MAP[permission.slug as keyof typeof PERMISSION_MAP]
		if (!mapping) continue

		rules.push({
			action: mapping.action,
			subject: mapping.subject,
			conditions: { locationId },
		})
	}

	return { rules, error: null }
}

export async function getRulesForUser(locationId?: string): Promise<Rule[]> {
	const result = await getRulesForUserSafe(locationId)
	if (result.error) throw result.error
	return result.rules
}
