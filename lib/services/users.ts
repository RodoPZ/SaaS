// lib/services/users.ts
import { listUsersByOrganizationRepo, showUserByIdRepo, updateUserRepo } from '@/lib/dal/usersRepo'
import { OrganizationId } from '@/lib/dtos/organizations'
import { ListUsersOutputSchema, UpdateUserInput, UserId, UserOutSchema } from '@/lib/dtos/users'

export async function listUsersService(organizationId: OrganizationId) {
	// Get raw data from repository
	const rawRows = await listUsersByOrganizationRepo(organizationId)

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
	return ListUsersOutputSchema.parse(mappedUsers)
}

// New service function to get a specific user by ID
export async function showUserService(userId: UserId) {
	// Get raw data from repository
	const user = await showUserByIdRepo(userId)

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
	return UserOutSchema.parse(mappedUser)
}

// Service function to update a user
export async function updateUserService(input: UpdateUserInput) {
	// Update user in repository
	const result = await updateUserRepo(input.userId, {
		firstName: input.firstName,
		middleName: input.middleName || '',
		lastName: input.lastName,
		gender: input.gender,
		birthdate: input.birthdate,
	})

	return UserOutSchema.parse(result)
}
