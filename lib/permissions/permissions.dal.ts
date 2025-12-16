// lib/permissions/permissions.dal.ts
import { UserLocationAssignmentId } from '@/lib/permissions/permissions.dtos'
import { BadRequestError, NotFoundError } from '@/lib/shared/errors'
import { createClient } from '@/lib/shared/supabase/server'
import { Database } from '@/lib/shared/types/database'

type PermissionRow = Database['public']['Tables']['permissions']['Row']

export type RolePermissionIdRow = {
	role_id: string
	permission_id: string
}

export async function listPermissionsRepo(): Promise<PermissionRow[]> {
	const supabase = await createClient()

	const { data, error } = await supabase.from('permissions').select('*').order('resource').order('action')

	if (error) throw error

	return data || []
}

export async function createRoleRepo(input: {
	userId: string
	locationId: string
	roleId?: string
	name?: string
	permissionIds?: string[]
	allowDuplicate?: boolean
}) {
	const supabase = await createClient()

	const { data, error } = await supabase.rpc('create_role', {
		p_user_id: input.userId,
		p_location_id: input.locationId,
		p_role_id: input.roleId,
		p_name: input.name,
		p_permission_ids: input.permissionIds,
		p_allow_duplicate: input.allowDuplicate ?? false,
	})
	if (error) {
		if (error.code === 'CE001') {
			throw new BadRequestError(error.message, 'DUPLICATED_PERMISSIONS')
		} else if (error.code === '23505') {
			throw new BadRequestError(error.message, 'DUPLICATED_RESOURCE')
		}
		throw error
	}

	return data
}

export async function deleteUserLocationAssignmentRepo(userLocationAssignmentId: UserLocationAssignmentId) {
	const supabase = await createClient()

	const { data: existingAssignment, error: checkError } = await supabase
		.from('user_location_assignments')
		.select('id')
		.eq('id', userLocationAssignmentId)
		.maybeSingle()

	if (checkError) throw checkError
	if (!existingAssignment) throw new NotFoundError()

	const { error } = await supabase.from('user_location_assignments').delete().eq('id', userLocationAssignmentId)

	if (error) throw error
}

export async function listPermissionsByRoleIdsRawRepo(input: { roleIds: string[] }): Promise<RolePermissionIdRow[]> {
	if (input.roleIds.length === 0) return []

	const supabase = await createClient()

	const { data: rolePermissionRows, error: rolePermissionsError } = await supabase
		.from('role_permissions')
		.select('role_id, permission_id')
		.in('role_id', input.roleIds)

	if (rolePermissionsError) throw rolePermissionsError
	return rolePermissionRows
}
