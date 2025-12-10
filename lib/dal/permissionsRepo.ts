// lib/dal/permissionsRepo.ts
import { createClient } from '@/lib/supabase/server'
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
	if (error) throw new Error(error.code)
	if (!data) throw new NotFoundError()

	return data
}

export async function deleteUserLocationAssignment(userLocationAssignmentId: string) {
	const supabase = await createClient()

	// Delete the location assignment directly by ID - RLS will handle authorization
	const { error } = await supabase.from('user_location_assignments').delete().eq('id', userLocationAssignmentId)

	if (error) throw new Error()
}
