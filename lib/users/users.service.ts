// lib/users/users.service.ts
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { listUsersByOrganizationRepo, showUserByIdRepo, updateUserRepo } from '@/lib/users/users.dal'
import { ListUsersOutputSchema, UpdateUserInput, UserId, UserOutSchema } from '@/lib/users/users.dtos'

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
	const rawUser = await showUserByIdRepo(userId)

	const user = rawUser
	const person = user.party.persons

	// Create display name from first and last name
	const displayName = [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(' ')

	const mappedUser = {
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

	// Validate output against DTO to guarantee shape
	return UserOutSchema.parse(mappedUser)
}

export async function updateUserService(input: UpdateUserInput) {
	// Update the person record
	await updateUserRepo(input.userId, {
		firstName: input.firstName,
		middleName: input.middleName,
		lastName: input.lastName,
		gender: input.gender,
		birthdate: input.birthdate,
	})

	// Fetch the complete updated user data
	const rawUser = await showUserByIdRepo(input.userId)

	const user = rawUser
	const person = user.party.persons

	// Create display name from first and last name
	const displayName = [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(' ')

	const mappedUser = {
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

	return UserOutSchema.parse(mappedUser)
}
