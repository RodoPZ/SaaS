// lib/services/users.ts
import { getUsersByOrganization } from '@/lib/dal/usersRepo'
import { ListUsersInput, ListUsersOutputSchema } from '@/lib/dtos/users'

export async function listUsersService(input: ListUsersInput) {
	// Get raw data from repository
	const rawRows = await getUsersByOrganization(input.organizationId)

	// Transform raw database structure to business objects
	const mappedUsers = rawRows
		.map((membership) => {
			const user = membership.user
			if (!user?.id) return null

			// Create display name from first and last name
			const person = user.party?.persons
			const displayName = [person?.first_name, person?.last_name].filter(Boolean).join(' ') || 'Unnamed User'

			return {
				id: user.id,
				name: displayName,
				username: user.username,
				email: user.email ?? '',
				slug: user.party?.slug ?? '',
			}
		})
		.filter((user) => user !== null)

	// Validate output against DTO to guarantee shape
	return ListUsersOutputSchema.parse(mappedUsers)
}
