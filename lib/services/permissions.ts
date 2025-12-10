// lib/services/permissions.ts
import { createRole, deleteUserLocationAssignment, listPermissions } from '@/lib/dal/permissionsRepo'
import { CreateRoleInput, CreateRoleOutputSchema, ListPermissionsOutputSchema } from '@/lib/dtos/permissions'
import { ValidationError } from '../errors'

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
	const parsedOutput = ListPermissionsOutputSchema.safeParse(mappedPermissions)
	// TODO: Send parsed output directly to the validation error handler
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}

export async function createRoleService(input: CreateRoleInput) {
	// Call repository function
	const result = await createRole(input)

	// Transform snake_case to camelCase for frontend consistency
	const transformed = {
		membershipId: result.membership_id,
		locationId: result.location_id,
		roleId: result.role_id,
		name: result.name,
		customRoleCreated: result.custom_role_created,
	}

	// Validate output against DTO
	const parsedOutput = CreateRoleOutputSchema.safeParse(transformed)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))

	return parsedOutput.data
}

export async function deleteUserLocationAssignmentService(userLocationAssignmentId: string) {
	return await deleteUserLocationAssignment(userLocationAssignmentId)
}
