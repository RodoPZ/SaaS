// lib/services/permissions.ts
import { createRole, deleteUserLocationAssignment, listPermissions } from '@/lib/dal/permissionsRepo'
import {
	CreateRoleInput,
	CreateRoleOutputSchema,
	DeleteUserLocationAssignmentInput,
	ListPermissionsOutputSchema,
} from '@/lib/dtos/permissions'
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

	// Validate output against DTO
	const parsedOutput = CreateRoleOutputSchema.safeParse(result)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}

export async function deleteUserLocationAssignmentService(input: DeleteUserLocationAssignmentInput) {
	// Call repository function
	const result = await deleteUserLocationAssignment(input)

	return result
}
