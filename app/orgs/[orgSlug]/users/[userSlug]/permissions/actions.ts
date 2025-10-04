// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import { AssignUserLocationPermissionsInputSchema } from '@/lib/dtos/permissions'
import { GetRolesInputSchema } from '@/lib/dtos/roles'
import {
	createUserLocationPermissionsService,
	deleteUserLocationAssignmentService,
	listPermissionsService,
} from '@/lib/services/permissions'
import { listRolesService } from '@/lib/services/roles'

export async function listRoles(orgId: string, includeSystemRoles: boolean = false) {
	// Parse and validate input
	const input = GetRolesInputSchema.parse({ orgId, includeSystemRoles })

	// Call service
	return listRolesService(input)
}

export async function listUserRoles(userId: string, orgId: string) {
	// Parse and validate input
	const input = GetRolesInputSchema.parse({ orgId, userId })

	// Call service - this will include location information
	return listRolesService(input)
}

export async function listPermissions() {
	// Call service
	return listPermissionsService()
}

export async function createUserLocationPermissions(input: {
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
	return createUserLocationPermissionsService(validatedInput)
}

export async function deleteUserLocationAssignment(input: { userId: string; locationId: string; orgId: string }) {
	// Call service
	return deleteUserLocationAssignmentService(input)
}
