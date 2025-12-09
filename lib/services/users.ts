// lib/services/users.ts
import { listUsersByOrganization, showUserById, updateUser } from '@/lib/dal/usersRepo'
import { ListUsersOutputSchema, UpdateUserInput, UserOutSchema } from '@/lib/dtos/users'
import { ParameterMissingError, ValidationError } from '../errors'

export async function listUsersService(organizationId: string) {
	if (!organizationId) throw new ParameterMissingError('organizationId')

	// Get raw data from repository
	const rawRows = await listUsersByOrganization(organizationId)

	// Transform raw database structure to business objects
	const mappedUsers = rawRows
		.map((membership) => {
			const user = membership.user
			if (!user.id || !user.party || !user.party.persons) return null

			// Create display name from first and last name
			const person = user.party.persons
			const displayName = [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(' ')

			return {
				id: user.id,
				name: displayName,
				email: user.email,
				firstName: person.first_name,
				middleName: person.middle_name ?? undefined,
				lastName: person.last_name,
				gender: person.gender,
				birthdate: person.birthdate,
				slug: user.party.slug,
				isSuperAdmin: user.is_super_admin,
			}
		})
		.filter((user) => user !== null)

	// Validate output against DTO to guarantee shape
	const parsedOutput = ListUsersOutputSchema.safeParse(mappedUsers)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}

// New service function to get a specific user by ID
export async function showUserService(userId: string) {
	if (!userId) throw new ParameterMissingError('userId')

	// Get raw data from repository
	const user = await showUserById(userId)

	// Create display name from first and last name
	const person = user.party.persons
	const displayName = [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(' ')

	const mappedUser = {
		id: user.id,
		name: displayName,
		email: user.email,
		slug: user.party.slug,
		firstName: person.first_name,
		middleName: person.middle_name ?? undefined,
		lastName: person.last_name,
		gender: person.gender,
		birthdate: person.birthdate,
		isSuperAdmin: user.is_super_admin,
	}

	// Validate output against DTO to guarantee shape
	const parsedOutput = UserOutSchema.safeParse(mappedUser)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}

// Service function to update a user
export async function updateUserService(input: UpdateUserInput) {
	// Update user in repository
	const result = await updateUser(input.userId, {
		firstName: input.firstName,
		middleName: input.middleName || '',
		lastName: input.lastName,
		gender: input.gender,
		birthdate: input.birthdate,
	})

	const validatedOutput = UserOutSchema.safeParse(result)
	if (!validatedOutput.success) throw new ValidationError(validatedOutput.error.issues[0].path.join('.'))
	return validatedOutput.data
}
