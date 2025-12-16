// app/users/actions.ts
'use server'

import { runAction } from '@/lib/actions/actionWrapper'
import { OrganizationIdSchema } from '@/lib/dtos/organizations'
import { ListUsersOutput, UpdateUserInputSchema, UserIdSchema, UserOut } from '@/lib/dtos/users'
import { listUsersService, showUserService, updateUserService } from '@/lib/services/users'

export async function listUsersAction(organizationId: unknown) {
	return runAction<ListUsersOutput, typeof OrganizationIdSchema>(
		OrganizationIdSchema,
		organizationId,
		(parsedOrganizationId) => listUsersService(parsedOrganizationId)
	)
}

export async function showUserAction(userId: unknown) {
	return runAction<UserOut, typeof UserIdSchema>(UserIdSchema, userId, (parsedUserId) => showUserService(parsedUserId))
}

export async function updateUserAction(userData: unknown) {
	return runAction<UserOut, typeof UpdateUserInputSchema>(UpdateUserInputSchema, userData, (parsedUserData) =>
		updateUserService(parsedUserData)
	)
}
