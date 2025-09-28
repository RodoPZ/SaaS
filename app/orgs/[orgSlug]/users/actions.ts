// app/users/actions.ts
'use server'

import { GetUserByIdInputSchema, ListUsersInputSchema, UpdateUserInputSchema } from '@/lib/dtos/users'
import { getUserByIdService, listUsersService, updateUserService } from '@/lib/services/users'

export async function getUsers(organizationId: string) {
	const input = ListUsersInputSchema.parse({ organizationId })

	return listUsersService(input)
}

export async function getUserById(userId: string) {
	const input = GetUserByIdInputSchema.parse({ userId })

	return getUserByIdService(input)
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
