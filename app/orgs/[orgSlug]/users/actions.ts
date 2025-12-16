// app/users/actions.ts
'use server'

import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { runAction } from '@/lib/shared/actions/actionWrapper'
import { ListUsersOutput, UpdateUserInputSchema, UserIdSchema, UserOut } from '@/lib/users/users.dtos'
import { listUsersService, showUserService, updateUserService } from '@/lib/users/users.service'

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
