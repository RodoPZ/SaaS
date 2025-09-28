// lib/dal/organizationsRepo.ts
import { createClient } from '@/lib/supabase/server'
import { Database } from '../types/database'

type MembershipRow = Database['public']['Tables']['user_organization_memberships']['Row']
type OrganizationRow = Database['public']['Tables']['organizations']['Row']
type OrganizationInsert = Database['public']['Tables']['organizations']['Insert']
type PartyRow = Database['public']['Tables']['party']['Row']
type RoleRow = Database['public']['Tables']['organization_roles']['Row']

type MembershipWithOrganizationAndRole = Pick<MembershipRow, 'id'> & {
	organization:
		| (Pick<OrganizationRow, 'party_id' | 'legal_name' | 'trade_name'> & {
				party: (Pick<PartyRow, 'slug'> & {}) | null
		  })
		| null
	role: (Pick<RoleRow, 'id' | 'slug' | 'name'> & {}) | null
}

type OrganizationWithParty = Pick<OrganizationRow, 'party_id' | 'legal_name' | 'trade_name' | 'created_at'> & {
	party: Pick<PartyRow, 'slug'> | null
}

type organizationCreateData = Pick<OrganizationInsert, 'legal_name' | 'trade_name' | 'notes'>

export async function getOrganizationsForUser(userId: string): Promise<MembershipWithOrganizationAndRole[]> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('user_organization_memberships')
		.select(
			`
      organization:organizations (
        party_id,
        legal_name,
        trade_name,
				party:party (
					slug
				)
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
	if (!data) return []
	return data as unknown as MembershipWithOrganizationAndRole[]
}

export async function getOrganizationById(orgId: string): Promise<OrganizationWithParty | null> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('organizations')
		.select(
			`
			party_id,
			legal_name,
			trade_name,
			created_at,
			party:party (
				slug
			)
		`
		)
		.eq('party_id', orgId)
		.single()

	if (error) throw error
	if (!data) return null
	return data as unknown as OrganizationWithParty
}

export async function createOrganization(data: organizationCreateData, userId: string) {
	const supabase = await createClient()

	// Generate slug
	const partySlug = `org-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

	// Use a database function to ensure atomic transaction
	const { data: result, error } = await supabase.rpc('create_organization_with_owner', {
		p_legal_name: data.legal_name,
		p_party_slug: partySlug,
		p_user_id: userId,
		p_trade_name: data.trade_name || null,
		p_notes: data.notes || null,
	})

	if (error) throw error

	// The function returns an array, so we need the first result
	return result[0]
}
