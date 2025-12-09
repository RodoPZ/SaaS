// lib/dal/permissionsRepo.ts
import { createClient } from '@/lib/supabase/server'
import { DeleteUserLocationAssignmentInput } from '../dtos/permissions'
import { NotFoundError } from '../errors'
import { Database } from '../types/database'

type PermissionRow = Database['public']['Tables']['permissions']['Row']

export async function listPermissions(): Promise<PermissionRow[]> {
	const supabase = await createClient()

	const { data, error } = await supabase.from('permissions').select('*').order('resource').order('action')

	if (error) throw new Error()

	return data || []
}

export async function createRole(input: {
	userId: string
	locationId: string
	roleId?: string
	name?: string
	permissionIds?: string[]
}) {
	const supabase = await createClient()

	const { data, error } = await supabase.rpc('create_role', {
		p_user_id: input.userId,
		p_location_id: input.locationId,
		p_role_id: input.roleId,
		p_name: input.name,
		p_permission_ids: input.permissionIds,
	})

	if (error) throw new Error()
	if (!data) throw new NotFoundError()

	return data
}

export async function deleteUserLocationAssignment(input: DeleteUserLocationAssignmentInput) {
	const userId = input.userId
	const locationId = input.locationId

	const supabase = await createClient()

	// Load the userLocationAssignment - RLS will handle authorization
	const { data: assignment, error: assignmentError } = await supabase
		.from('user_location_assignments')
		.select(
			`
			id,
			user_organization_memberships!inner(user_id)
		`
		)
		.eq('user_organization_memberships.user_id', userId)
		.eq('location_id', locationId)
		.single()

	if (assignmentError) throw new Error()
	if (!assignment) throw new NotFoundError()

	// Delete the location assignment
	const { error } = await supabase.from('user_location_assignments').delete().eq('id', assignment.id)

	if (error) throw new Error()
}
