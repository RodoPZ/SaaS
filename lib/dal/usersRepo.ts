// lib/dal/usersRepo.ts
import { createClient } from '@/utils/supabase/server'

// Raw database row type - matches what Supabase returns
type UserMembershipRow = {
	user?: {
		id?: string
		party?: {
			persons?: { first_name: string | null; last_name: string | null } | null
		} | null
	}
}

export async function getUsersByOrganization(organizationId: string): Promise<UserMembershipRow[]> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('user_organization_memberships')
		.select(
			`
			user:users (
				id,
				party:party (
					persons (
						first_name,
						last_name
					)
				)
			)
		`
		)
		.eq('organization_party_id', organizationId)

	if (error) throw error

	// Return raw data - no transformation here
	return (data as UserMembershipRow[]) ?? []
}
