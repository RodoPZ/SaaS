// lib/services/users.ts
import { getUserBySlug, getUsersByOrganization, updateUser } from '@/lib/dal/usersRepo'
import {
	GetUserBySlugInput,
	ListUsersInput,
	ListUsersOutputSchema,
	UpdateUserInput,
	UpdateUserInputSchema,
	UserOutSchema,
} from '@/lib/dtos/users'

export async function listUsersService(input: ListUsersInput) {
	// Get raw data from repository
	const rawRows = await getUsersByOrganization(input.organizationId)
	if (!rawRows) return []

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
			}
		})
		.filter((user) => user !== null)

	// Validate output against DTO to guarantee shape
	return ListUsersOutputSchema.parse(mappedUsers)
}

// New service function to get a specific user by slug (global lookup)
export async function getUserBySlugService(input: GetUserBySlugInput) {
	// Get raw data from repository
	const user = await getUserBySlug(input.userSlug)

	// If no user found, return null
	if (!user || !user.party || !user.party.persons) return null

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
	}

	// Validate output against DTO to guarantee shape
	return UserOutSchema.parse(mappedUser)
}

// Service function to update a user
export async function updateUserService(input: UpdateUserInput) {
	// Validate input against DTO
	const validatedInput = UpdateUserInputSchema.parse(input)

	// Update user in repository
	const result = await updateUser(
		validatedInput.userId,
		validatedInput.firstName,
		validatedInput.middleName || '',
		validatedInput.lastName,
		validatedInput.gender,
		validatedInput.birthdate
	)

	return result
}
