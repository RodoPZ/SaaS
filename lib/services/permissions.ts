// lib/services/permissions.ts
import { createUserLocationPermissions, deleteUserLocationAssignment, listPermissions } from '@/lib/dal/permissionsRepo'
import {
	AssignUserLocationPermissionsInput,
	AssignUserLocationPermissionsOutputSchema,
	DeleteUserLocationAssignmentInput,
	ListPermissionsOutputSchema,
} from '@/lib/dtos/permissions'

export async function listPermissionsService() {
	// Get raw data from repository
	const rawPermissions = await listPermissions()

	// Transform raw database structure to business objects
	const mappedPermissions = rawPermissions.map((permission) => ({
		id: permission.id,
		slug: permission.slug,
		resource: permission.resource,
		action: permission.action,
		scope: permission.scope,
	}))

	// Validate output against DTO to guarantee shape
	return ListPermissionsOutputSchema.parse(mappedPermissions)
}

export async function createUserLocationPermissionsService(input: AssignUserLocationPermissionsInput) {
	// Call repository function
	const result = await createUserLocationPermissions(input)

	// Validate output against DTO
	return AssignUserLocationPermissionsOutputSchema.parse(result)
}

export async function deleteUserLocationAssignmentService(input: DeleteUserLocationAssignmentInput) {
	// Call repository function
	const result = await deleteUserLocationAssignment(input)

	return result
}
