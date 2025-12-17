// lib/permissions/permissions.service.ts
import { deleteUserLocationAssignmentRepo, listPermissionsRepo } from '@/lib/permissions/permissions.dal'
import { ListPermissionsOutputSchema, UserLocationAssignmentId } from '@/lib/permissions/permissions.dtos'

export async function listPermissionsService() {
	// Get raw data from repository
	const rawPermissions = await listPermissionsRepo()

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

export async function deleteUserLocationAssignmentService(userLocationAssignmentId: UserLocationAssignmentId) {
	return await deleteUserLocationAssignmentRepo(userLocationAssignmentId)
}
