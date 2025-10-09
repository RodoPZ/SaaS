// app/users/actions.ts
'use server'

import { UpdateUserInputSchema } from '@/lib/dtos/users'
import { listUsersService, showUserService, updateUserService } from '@/lib/services/users'

export async function listUsers(organizationId: string) {
	return listUsersService(organizationId)
}

export async function showUser(userId: string) {
	return showUserService(userId)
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
