// lib/dal/permissionsRepo.ts
import { createClient } from '@/lib/supabase/server'
import { Database } from '../types/database'

type PermissionRow = Database['public']['Tables']['permissions']['Row']

export async function getAllPermissions(): Promise<PermissionRow[]> {
	const supabase = await createClient()

	const { data, error } = await supabase.from('permissions').select('*').order('resource').order('action')

	if (error) throw error

	return data || []
}

export async function assignUserLocationPermissions(input: {
	userId: string
	locationId: string
	roleId?: string
	createCustom?: boolean
	customRoleName?: string
	permissionIds?: string[]
}) {
	const supabase = await createClient()

	const { data, error } = await supabase.rpc('assign_user_location_permissions', {
		p_user_id: input.userId,
		p_location_id: input.locationId,
		p_role_id: input.roleId,
		p_create_custom: input.createCustom,
		p_custom_role_name: input.customRoleName,
		p_permission_ids: input.permissionIds,
	})

	if (error) throw error

	return data
}

export async function deleteUserLocationAssignment(input: { userId: string; locationId: string; orgId: string }) {
	const supabase = await createClient()

	// First get the membership ID for this user and org
	const { data: membership, error: membershipError } = await supabase
		.from('user_organization_memberships')
		.select('id')
		.eq('user_id', input.userId)
		.eq('organization_party_id', input.orgId)
		.single()

	if (membershipError) throw membershipError
	if (!membership) throw new Error('User is not a member of this organization')

	// Delete the location assignment
	const { error } = await supabase
		.from('user_location_assignments')
		.delete()
		.eq('membership_id', membership.id)
		.eq('location_id', input.locationId)

	if (error) throw error

	return { success: true }
}
