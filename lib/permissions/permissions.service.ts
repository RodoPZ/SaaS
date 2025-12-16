// lib/permissions/permissions.service.ts
import {
	createRoleRepo,
	deleteUserLocationAssignmentRepo,
	listPermissionsRepo,
} from '@/lib/permissions/permissions.dal'
import {
	CreateRoleInput,
	CreateRoleOutputSchema,
	ListPermissionsOutputSchema,
	UserLocationAssignmentId,
} from '@/lib/permissions/permissions.dtos'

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

export async function createRoleService(input: CreateRoleInput) {
	// Call repository function
	const result = await createRoleRepo(input)

	// Transform snake_case to camelCase for frontend consistency
	const transformed = {
		membershipId: result.membership_id,
		locationId: result.location_id,
		roleId: result.role_id,
		name: result.name,
		customRoleCreated: result.custom_role_created,
	}

	// Validate output against DTO
	return CreateRoleOutputSchema.parse(transformed)
}

export async function deleteUserLocationAssignmentService(userLocationAssignmentId: UserLocationAssignmentId) {
	return await deleteUserLocationAssignmentRepo(userLocationAssignmentId)
}
