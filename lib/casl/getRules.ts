// lib/dal/getRulesForUser.ts
import { createClient } from '@/lib/supabase/server'
import { PERMISSION_MAP } from './permissionMap'
import type { Rule } from './types'

export async function getRulesForUser(locationId?: string): Promise<Rule[]> {
	const supabase = await createClient()

	// 0) who am I?
	const { data: auth, error: authErr } = await supabase.auth.getUser()
	if (authErr) throw authErr
	const currentUser = auth?.user
	if (!currentUser) return []

	// 1) super-admin gets everything
	const { data: me, error: meErr } = await supabase
		.from('users')
		.select('is_super_admin')
		.eq('id', currentUser.id)
		.single()
	if (meErr) throw meErr
	if (me?.is_super_admin) return [{ action: 'manage', subject: 'all' }]

	// 2) no location → no rules (your simplified model is location-scoped)
	if (!locationId) return []

	// 3) find THIS user's single assignment at this location
	//    (thanks to UNIQUE (membership_id, location_id) this is at most one)
	const { data: assignment, error: assignmentErr } = await supabase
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
	if (assignmentErr) throw assignmentErr
	if (!assignment?.role_id) return []

	// 4) permissions for that one role
	const { data: rolePerms, error: rolePermsErr } = await supabase
		.from('role_permissions')
		.select('permission_id')
		.eq('role_id', assignment.role_id)
	if (rolePermsErr) throw rolePermsErr
	const permIds = rolePerms.map((rp) => rp.permission_id)
	if (permIds.length === 0) return []

	const { data: perms, error: permsErr } = await supabase.from('permissions').select('slug, scope').in('id', permIds)
	if (permsErr) throw permsErr

	// 5) map to CASL rules (location-scoped only)
	const rules: Rule[] = []
	for (const p of perms) {
		const map = PERMISSION_MAP[p.slug as keyof typeof PERMISSION_MAP]
		if (!map) continue
		// Your current model is location-only; tie rules to that location
		rules.push({
			action: map.action,
			subject: map.subject,
			conditions: { locationId },
		})
	}

	return rules
}
