// lib/dal/usersRepo.ts
import { createAdminClient, createClient } from '@/lib/supabase/server'

// Raw database row type - matches what Supabase returns
type UserMembershipRow = {
	user?: {
		id?: string
		party?: {
			persons?: { first_name: string | null; last_name: string | null } | null
			slug: string | null
		} | null
		username: string | null
		email: string | null
	}
}

export async function getUsersByOrganization(organizationId: string): Promise<UserMembershipRow[]> {
	const supabase = await createClient()
	const adminSupabase = await createAdminClient()

	// First, get the user memberships
	const { data: memberships, error: membershipsError } = await supabase
		.from('user_organization_memberships')
		.select(
			`
			user:users (
				id,
				party:party (
					persons (
						first_name,
						last_name
					),
					slug
				),
				username
			)
		`
		)
		.eq('organization_party_id', organizationId)

	if (membershipsError) throw membershipsError

	// Get user IDs (filter out null users and get their IDs)
	const validMemberships = (memberships as unknown as UserMembershipRow[])?.filter((m) => m.user !== null) ?? []
	const userIds = validMemberships.map((m) => m.user!.id)

	if (userIds.length === 0) {
		return []
	}

	// Fetch user emails using admin API
	const { data: authUsers, error: authError } = await adminSupabase.auth.admin.listUsers()

	if (authError) throw authError

	// Create a map of user ID to email
	const emailMap = new Map(authUsers.users.map((user) => [user.id, user.email]))

	// Combine membership data with email data
	const result = validMemberships.map((membership) => {
		const user = membership.user!
		return {
			user: {
				id: user.id,
				party: user.party,
				username: user.username,
				email: user.id ? emailMap.get(user.id) : null,
				slug: user.party?.slug ?? '',
			},
		}
	})

	// Return raw data - no transformation here
	return result as UserMembershipRow[]
}
