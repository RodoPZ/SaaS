// lib/dal/organizationsRepo.ts
import { createClient } from '@/utils/supabase/server'

type MembershipRow = {
	organization: {
		party_id: string
		legal_name: string | null
		trade_name: string | null
	} | null
	role: {
		id: string
		slug: string | null
		name: string | null
	} | null
}

export async function getOrganizationsForUser(userId: string): Promise<MembershipRow[]> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('user_organization_memberships')
		.select(
			`
      organization:organizations (
        party_id,
        legal_name,
        trade_name
      ),
      role:organization_roles (
        id,
        slug,
        name
      )
    `
		)
		.eq('user_id', userId)

	if (error) throw error
	return (data as unknown as MembershipRow[]) ?? []
}
