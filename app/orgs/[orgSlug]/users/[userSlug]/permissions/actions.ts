// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import {
	CreateRoleInputSchema,
	CreateRoleOutput,
	UserLocationAssignmentIdSchema,
} from '@/lib/permissions/permissions.dtos'
import { deleteUserLocationAssignmentService, listPermissionsService } from '@/lib/permissions/permissions.service'
import { ListRolesInputSchema, ListRolesOutput } from '@/lib/roles/roles.dtos'
import { listRolesService, upsertUserLocationRoleService } from '@/lib/roles/roles.service'
import { runAction } from '@/lib/shared/actions/actionWrapper'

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
		upsertUserLocationRoleService(parsedInput)
	)
}

export async function deleteUserLocationAssignmentAction(userLocationAssignmentId: unknown) {
	return runAction<void, typeof UserLocationAssignmentIdSchema>(
		UserLocationAssignmentIdSchema,
		userLocationAssignmentId,
		(parsedUserLocationAssignmentId) => deleteUserLocationAssignmentService(parsedUserLocationAssignmentId)
	)
}
