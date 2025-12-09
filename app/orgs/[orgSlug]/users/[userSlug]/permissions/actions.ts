// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import { response } from '@/lib/actions/response'
import {
	CreateRoleInputSchema,
	CreateRoleOutput,
	DeleteUserLocationAssignmentInput,
	DeleteUserLocationAssignmentInputSchema,
	ListPermissionsOutput,
} from '@/lib/dtos/permissions'
import { ListRolesInput, ListRolesInputSchema, ListRolesOutput } from '@/lib/dtos/roles'
import { ValidationError } from '@/lib/errors'
import {
	createRoleService,
	deleteUserLocationAssignmentService,
	listPermissionsService,
} from '@/lib/services/permissions'
import { listRolesService } from '@/lib/services/roles'

export async function listRolesSafe({ orgId, userId, params }: ListRolesInput) {
	try {
		// Parse and validate input
		const parsedInput = ListRolesInputSchema.safeParse({ orgId, userId, params })
		if (!parsedInput.success) throw new ValidationError(parsedInput.error.issues[0].path.join('.'))

		const result = await listRolesService(parsedInput.data)
		return response<ListRolesOutput>(result)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function listRoles(input: ListRolesInput) {
	const { data, error } = await listRolesSafe(input)
	if (error) throw error
	return data
}

// TODO: Make a generic withErrorHandling function
export const listPermissionsSafe = async () => {
	try {
		const result = await listPermissionsService()
		return response<ListPermissionsOutput>(result)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

// TODO: Make a generic handler here
export async function listPermissions() {
	const { data, error } = await listPermissionsSafe()
	if (error) throw error
	return data
}

export async function createRoleSafe(input: {
	userId: string
	locationId: string
	roleId?: string
	name?: string
	permissionIds?: string[]
}) {
	try {
		const parsedInput = CreateRoleInputSchema.safeParse(input)
		if (!parsedInput.success) throw new ValidationError(parsedInput.error.issues[0].path.join('.'))
		const result = await createRoleService(parsedInput.data)
		return response<CreateRoleOutput>(result)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function deleteUserLocationAssignmentSafe(input: DeleteUserLocationAssignmentInput) {
	try {
		const parsedInput = DeleteUserLocationAssignmentInputSchema.safeParse(input)
		if (!parsedInput.success) throw new ValidationError(parsedInput.error.issues[0].path.join('.'))
		await deleteUserLocationAssignmentService(parsedInput.data)
		return response(null)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		throw response(err)
	}
}
