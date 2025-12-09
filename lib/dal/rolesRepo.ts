// lib/dal/rolesRepo.ts
import { createClient } from '@/lib/supabase/server'
import { ListRolesInput } from '../dtos/roles'
import { Database } from '../types/database'

type PermissionRow = Database['public']['Tables']['permissions']['Row']
type RoleRow = Database['public']['Tables']['roles']['Row']
type RoleWithNestedPermissions = RoleRow & {
	role_permissions?: Array<{
		permissions: PermissionRow
	}>
}

export interface RoleWithPermissions extends RoleRow {
	permissionIds?: string[]
	locationIds?: string[] // location IDs for userId-filtered queries
}

export interface ListRolesParams {
	includeFields: { permissions?: boolean }
}

export async function listRoles({ orgId, userId, params }: ListRolesInput): Promise<RoleWithPermissions[]> {
	const supabase = await createClient()

	let locationIdsByRole = new Map<string, string[]>()

	// Build the base query with permissions included if requested
	let selectFields = `
		id,
		organization_party_id,
		slug,
		name,
		is_system,
		created_at,
		updated_at
	`

	if (params?.includeFields?.permissions) {
		selectFields += `,
		role_permissions(
			permissions(id)
		)`
	}

	let rolesQuery = supabase.from('v_assignable_roles').select(selectFields)

	if (userId) {
		const { data: locAssignments, error: locError } = await supabase
			.from('user_location_assignments')
			.select(
				`
				role_id,
				location_id,
				user_organization_memberships!inner(user_id, organization_party_id)
			`
			)
			.eq('user_organization_memberships.user_id', userId)
			.eq('user_organization_memberships.organization_party_id', orgId)

		if (locError) throw locError
		if (!locAssignments) return []

		const uniqueRoleIds = [...new Set(locAssignments.map((a) => a.role_id).filter(Boolean))]
		locationIdsByRole = new Map<string, string[]>(
			uniqueRoleIds.map((roleId) => {
				const locationIds = locAssignments.filter((a) => a.role_id === roleId).map((a) => a.location_id)
				return [roleId, locationIds]
			})
		)
		rolesQuery = rolesQuery.in('id', uniqueRoleIds)
	} else if (orgId) {
		rolesQuery = rolesQuery.or(`organization_party_id.eq.${orgId},organization_party_id.is.null`)
	}

	// Order by replicating the view's sort_key logic: system roles first, then alphabetical
	const { data: roleRows, error: rolesError } = await rolesQuery.order('sort_key', { ascending: true })

	if (rolesError) throw Error()
	if (!roleRows) return []

	const locationsByRole: Record<string, string[]> = {}
	if (userId && locationIdsByRole.size > 0) {
		for (const [roleId, locationIds] of locationIdsByRole.entries()) {
			locationsByRole[roleId] = locationIds
		}
	}

	return (roleRows as unknown as RoleWithNestedPermissions[]).map((role) => {
		const roleLocations = userId && role.id && locationsByRole[role.id] ? locationsByRole[role.id] : undefined
		return {
			...role,
			...(params?.includeFields?.permissions
				? {
						permissionIds: role.role_permissions?.map((rp) => rp.permissions.id).filter(Boolean) || [],
					}
				: {}),
			...(roleLocations && Array.isArray(roleLocations) ? { locationIds: roleLocations } : {}),
		}
	})
}
