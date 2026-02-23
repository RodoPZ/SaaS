// lib/users/users.service.ts
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { listUsersByOrganizationRepo, showUserByIdRepo, updateUserRepo } from '@/lib/users/users.dal'
import { ListUsersOutputSchema, UpdateUserInput, UserId, UserOutSchema } from '@/lib/users/users.dtos'
import { ForbiddenError } from '@casl/ability'
import { getAbilityFor } from '../shared/casl/buildAbility.server'
import { NotFoundError } from '../shared/errors'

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

	if (!rawUser) throw new NotFoundError()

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
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'user')

	// 1) Service prepares DB update shape
	const updateData = {
		first_name: input.firstName,
		last_name: input.lastName,
		...(input.middleName !== undefined ? { middle_name: input.middleName ?? null } : {}),
		...(input.gender !== undefined ? { gender: input.gender ?? null } : {}),
		...(input.birthdate !== undefined ? { birthdate: input.birthdate ?? null } : {}),
	}

	// 2) DAL does only DB work (and should return null if not found)
	const updatedPerson = await updateUserRepo(input.userId, updateData)
	if (!updatedPerson) throw new NotFoundError()

	// 3) Fetch full user row for response shape (or skip this if your repo can return enough)
	const user = await showUserByIdRepo(input.userId)
	if (!user) throw new NotFoundError()

	const person = user.party.persons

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
