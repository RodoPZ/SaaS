// app/users/actions.ts
'use server'

import { GetUserBySlugInputSchema, ListUsersInputSchema, UpdateUserInputSchema } from '@/lib/dtos/users'
import { getUserBySlugService, listUsersService, updateUserService } from '@/lib/services/users'

export async function getUsers(organizationId: string) {
	const input = ListUsersInputSchema.parse({ organizationId })

	return listUsersService(input)
}

export async function getUserBySlug(userSlug: string) {
	const input = GetUserBySlugInputSchema.parse({ userSlug })

	return getUserBySlugService(input)
}

export async function updateUser(userData: {
	userId: string
	firstName: string
	lastName: string
	middleName?: string
	gender?: string
	birthdate?: string
}) {
	const input = UpdateUserInputSchema.parse(userData)

	return updateUserService(input)
}
