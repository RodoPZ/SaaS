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

// lib/roles/roles.repo.ts

export type UpsertUserLocationRoleRepoInput = {
	userId: string
	locationId: string
	roleId?: string
	name?: string
	permissionIds?: string[]
	allowDuplicate?: boolean
}

export type UpsertUserLocationRoleRepoResult = {
	membership_id: string
	location_id: string
	role_id: string
	name: string | null
	custom_role_created: boolean
}

export async function upsertUserLocationRoleRepo(
	input: UpsertUserLocationRoleRepoInput
): Promise<UpsertUserLocationRoleRepoResult> {
	const supabase = await createClient()

	const { data: rpcResult, error: rpcError } = await supabase.rpc('create_role', {
		p_user_id: input.userId,
		p_location_id: input.locationId,
		p_role_id: input.roleId ?? null,
		p_name: input.name ?? null,
		p_permission_ids: input.permissionIds ?? null,
		p_allow_duplicate: input.allowDuplicate ?? false,
	})

	if (rpcError) throw rpcError
	if (!rpcResult) throw new Error('RPC returned null')

	return rpcResult as unknown as UpsertUserLocationRoleRepoResult
}
