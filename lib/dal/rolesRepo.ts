// lib/dal/rolesRepo.ts
import { createClient } from '@/lib/supabase/server'
import { Database } from '../types/database'

type PermissionRow = Database['public']['Tables']['permissions']['Row']
type LocationRow = Database['public']['Tables']['locations']['Row']
type AssignableRoleViewRow = Database['public']['Views']['v_assignable_roles']['Row']

type LocationMinimalRow = Pick<LocationRow, 'party_id' | 'name' | 'kind' | 'code'>

export interface RoleWithPermissions extends AssignableRoleViewRow {
	permissions: PermissionRow[]
	locations?: LocationMinimalRow[] // for userId-filtered queries
}

export async function listRoles(
	orgId: string,
	userId?: string,
	options: { includeSystemRoles?: boolean } = {}
): Promise<RoleWithPermissions[]> {
	const supabase = await createClient()

	let allUserRoleIds: string[] = []
	let locationAssignments: Array<{ role_id: string; location: LocationMinimalRow }> = []

	if (userId) {
		const { data: memberships, error: membershipError } = await supabase
			.from('user_organization_memberships')
			.select('id, role_id')
			.eq('user_id', userId)
			.eq('organization_party_id', orgId)
		if (membershipError) throw membershipError
		if (!memberships?.length) return []

		const membershipIds = memberships.map((m) => m.id)

		const { data: locAssignments, error: locError } = await supabase
			.from('user_location_assignments')
			.select(
				`
				role_id,
				locations!inner(
					party_id,
					name,
					kind,
					code
				)
			`
			)
			.in('membership_id', membershipIds)
			.overrideTypes<{ locations: LocationMinimalRow }[]>()
		if (locError) throw locError

		const locRoleIds = (locAssignments || []).map((assignment) => assignment.role_id)
		allUserRoleIds = [...new Set(locRoleIds)]

		locationAssignments = (locAssignments || []).map((assignment) => ({
			role_id: assignment.role_id,
			location: assignment.locations as LocationMinimalRow,
		}))
	}

	let rolesQuery = supabase.from('v_assignable_roles').select<'*', AssignableRoleViewRow>('*')

	if (allUserRoleIds.length > 0) {
		rolesQuery = rolesQuery.in('id', allUserRoleIds)
	} else if (options.includeSystemRoles) {
		rolesQuery = rolesQuery.or(`organization_party_id.eq.${orgId},organization_party_id.is.null`)
	} else {
		rolesQuery = rolesQuery.eq('organization_party_id', orgId)
	}

	const { data: roleRows, error: rolesError } = await rolesQuery.order('sort_key', { ascending: true })
	if (rolesError) throw rolesError

	const finalRoleIds = roleRows?.map((role) => role.id) || []

	const { data: rolePermissions, error: permissionsError } = await supabase
		.from('role_permissions')
		.select('role_id, permissions(*)')
		.in('role_id', finalRoleIds)

	if (permissionsError) throw permissionsError

	const permissionsByRole = (rolePermissions || []).reduce(
		(acc, rolePermission) => {
			const roleId = rolePermission.role_id
			if (roleId) {
				if (!acc[roleId]) acc[roleId] = []
				acc[roleId].push(rolePermission.permissions as unknown as PermissionRow)
			}
			return acc
		},
		{} as Record<string, PermissionRow[]>
	)

	const locationsByRole: Record<string, LocationRow[]> = {}
	if (userId && locationAssignments.length > 0) {
		for (const assignment of locationAssignments) {
			const roleId = assignment.role_id
			if (!locationsByRole[roleId]) {
				locationsByRole[roleId] = []
			}
			locationsByRole[roleId].push(assignment.location as LocationRow)
		}
	}

	return (roleRows || []).map((role) => ({
		...role,
		permissions: role.id ? permissionsByRole[role.id] || [] : [],
		...(userId && role.id && locationsByRole[role.id] ? { locations: locationsByRole[role.id] } : {}),
	}))
}
