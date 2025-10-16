// lib/dal/getRulesForUser.ts
import { createClient } from '@/lib/supabase/server'
import { PERMISSION_MAP } from './permissionMap'
import type { Rule } from './types'

export async function getRulesForUser(locationId?: string): Promise<Rule[]> {
	const supabase = await createClient()

	const { data: auth, error: authErr } = await supabase.auth.getUser()
	if (authErr) throw authErr
	const currentUser = auth?.user
	if (!currentUser) {
		// not logged in — no rules
		return []
	}

	const userId = currentUser.id

	// 1. Check if user is super admin
	const { data: user, error: userError } = await supabase
		.from('users')
		.select('is_super_admin, id')
		.eq('id', userId)
		.single()
	if (userError) throw userError

	if (user?.is_super_admin) {
		return [{ action: 'manage', subject: 'all' }]
	}

	// 2. If no location specified, return empty rules
	if (!locationId) {
		return []
	}

	// 3. Get location assignments for this location
	const { data: locAssignments, error: locError } = await supabase
		.from('user_location_assignments')
		.select('role_id, location_id')
		.eq('location_id', locationId)
	if (locError) throw locError

	// 4. Collect all role IDs
	const roleIds = [...(locAssignments?.map((la) => la.role_id).filter(Boolean) ?? [])]
	if (roleIds.length === 0) return []

	// 5. Fetch permissions for all roles
	const { data: rolePermissions, error: rolePermError } = await supabase
		.from('role_permissions')
		.select('permission_id')
		.in('role_id', roleIds)
	if (rolePermError) throw rolePermError

	const permissionIds = Array.from(new Set(rolePermissions?.map((rp) => rp.permission_id) ?? []))
	if (permissionIds.length === 0) return []

	// 6. Fetch permission details
	const { data: permissions, error: permError } = await supabase
		.from('permissions')
		.select('id, slug, scope')
		.in('id', permissionIds)
	if (permError) throw permError

	// 7. Build CASL-compatible rules
	const rules: Rule[] = []

	for (const permission of permissions ?? []) {
		const mapping = PERMISSION_MAP[permission.slug as keyof typeof PERMISSION_MAP]
		if (!mapping) continue

		if (permission.scope === 'ORG') {
			// For org-scoped permissions, grant access without specific org conditions
			rules.push({
				action: mapping.action,
				subject: mapping.subject,
			})

			// Special handling for org-level location permissions:
			// Grant access to manage locations
			if (permission.slug.startsWith('locations.')) {
				rules.push({
					action: mapping.action,
					subject: mapping.subject,
				})
			}
		} else if (permission.scope === 'LOCATION' && locAssignments?.length) {
			for (const loc of locAssignments) {
				rules.push({
					action: mapping.action,
					subject: mapping.subject,
					conditions: { locationId: loc.location_id },
				})
			}
		}
	}
	return rules
}
