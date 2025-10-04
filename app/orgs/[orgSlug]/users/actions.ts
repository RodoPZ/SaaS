// app/users/actions.ts
'use server'

import { GetUserByIdInputSchema, ListUsersInputSchema, UpdateUserInputSchema } from '@/lib/dtos/users'
import { showUserService, listUsersService, updateUserService } from '@/lib/services/users'

export async function listUsers(organizationId: string) {
	const input = ListUsersInputSchema.parse({ organizationId })

	return listUsersService(input)
}

export async function showUser(userId: string) {
	const input = GetUserByIdInputSchema.parse({ userId })

	return showUserService(input)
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
