// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import { runAction } from '@/lib/actions/actionWrapper'
import { CreateRoleInputSchema, CreateRoleOutput, UserLocationAssignmentIdSchema } from '@/lib/dtos/permissions'
import { ListRolesInputSchema, ListRolesOutput } from '@/lib/dtos/roles'
import {
	createRoleService,
	deleteUserLocationAssignmentService,
	listPermissionsService,
} from '@/lib/services/permissions'
import { listRolesService } from '@/lib/services/roles'

export async function listRolesAction(input: unknown) {
	return runAction<ListRolesOutput, typeof ListRolesInputSchema>(ListRolesInputSchema, input, (parsedInput) =>
		listRolesService(parsedInput)
	)
}

export async function listPermissionsAction() {
	return runAction(() => listPermissionsService())
}

export async function createRoleAction(input: unknown) {
	return runAction<CreateRoleOutput, typeof CreateRoleInputSchema>(CreateRoleInputSchema, input, (parsedInput) =>
		createRoleService(parsedInput)
	)
}

export async function deleteUserLocationAssignmentAction(userLocationAssignmentId: unknown) {
	return runAction<void, typeof UserLocationAssignmentIdSchema>(
		UserLocationAssignmentIdSchema,
		userLocationAssignmentId,
		(parsedUserLocationAssignmentId) => deleteUserLocationAssignmentService(parsedUserLocationAssignmentId)
	)
}
