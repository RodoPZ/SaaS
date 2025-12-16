// lib/roles/roles.dal.ts
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'

export type AssignableRoleRow = Database['public']['Views']['v_assignable_roles']['Row']

/**
 * DAL #1: roles visible/assignable in an org (system + org roles),
 * optionally restricted to specific role ids.
 */
export async function listAssignableRolesRawRepo(input: {
	orgId: string
	roleIds?: string[]
}): Promise<AssignableRoleRow[]> {
	const supabase = await createClient()

	let rolesQuery = supabase
		.from('v_assignable_roles')
		.select('id, slug, name, is_system, organization_party_id, sort_key, created_at, updated_at')
		.or(`organization_party_id.eq.${input.orgId},organization_party_id.is.null`)
		.order('sort_key', { ascending: true })

	if (input.roleIds && input.roleIds.length > 0) {
		rolesQuery = rolesQuery.in('id', input.roleIds)
	}

	const { data: roleRows, error: rolesError } = await rolesQuery
	if (rolesError) throw rolesError
	return roleRows ?? []
}
