// app/users/actions.ts
'use server'

import { response } from '@/lib/actions/response'
import { ListUsersOutput, UpdateUserInputSchema, UserOut } from '@/lib/dtos/users'
import { ValidationError } from '@/lib/errors'
import { listUsersService, showUserService, updateUserService } from '@/lib/services/users'

export async function listUsersSafe(organizationId: string) {
	try {
		const users = await listUsersService(organizationId)
		return response<ListUsersOutput>(users)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function listUsers(organizationId: string) {
	const { data, error } = await listUsersSafe(organizationId)
	if (error) throw error
	return data
}

export async function showUserSafe(userId: string) {
	try {
		const user = await showUserService(userId)
		return response<UserOut>(user)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function showUser(userId: string) {
	const { data, error } = await showUserSafe(userId)
	if (error) throw error
	return data
}

export async function updateUserSafe(userData: {
	userId: string
	firstName: string
	lastName: string
	middleName?: string
	gender?: string
	birthdate?: string
}) {
	try {
		const parsedInput = UpdateUserInputSchema.safeParse(userData)
		if (!parsedInput.success) throw new ValidationError(parsedInput.error.issues[0].path.join('.'))

		const result = await updateUserService(parsedInput.data)
		return response<UserOut>(result)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}
