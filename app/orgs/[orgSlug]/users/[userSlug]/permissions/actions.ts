// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import { AssignUserLocationPermissionsInputSchema } from '@/lib/dtos/permissions'
import { GetRolesInputSchema } from '@/lib/dtos/roles'
import {
	assignUserLocationPermissionsService,
	deleteUserLocationAssignmentService,
	getAllPermissionsService,
} from '@/lib/services/permissions'
import { getRolesService } from '@/lib/services/roles'

export async function getRolesByOrganization(orgId: string, includeSystemRoles: boolean = false) {
	// Parse and validate input
	const input = GetRolesInputSchema.parse({ orgId, includeSystemRoles })

	// Call service
	return getRolesService(input)
}

export async function getUserRolesInOrganization(userId: string, orgId: string) {
	// Parse and validate input
	const input = GetRolesInputSchema.parse({ orgId, userId })

	// Call service - this will include location information
	return getRolesService(input)
}

export async function getAllPermissions() {
	// Call service
	return getAllPermissionsService()
}

export async function assignUserLocationPermissions(input: {
	userId: string
	locationId: string
	roleId?: string
	createCustom?: boolean
	customRoleName?: string
	permissionIds?: string[]
}) {
	// Parse and validate input
	const validatedInput = AssignUserLocationPermissionsInputSchema.parse(input)

	// Call service
	return assignUserLocationPermissionsService(validatedInput)
}

export async function deleteUserLocationAssignment(input: { userId: string; locationId: string; orgId: string }) {
	// Call service
	return deleteUserLocationAssignmentService(input)
}
