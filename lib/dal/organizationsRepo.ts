// lib/dal/organizationsRepo.ts
import { createClient } from '@/lib/supabase/server'

type MembershipRow = {
	organization: {
		party_id: string
		legal_name: string | null
		trade_name: string | null
		party: {
			slug: string | null
		} | null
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
	return (data as unknown as MembershipRow[]) ?? []
}

type CreateOrganizationData = {
	legal_name: string
	trade_name?: string
	description?: string
}

type OrganizationBySlugRow = {
	party_id: string
	legal_name: string
	trade_name: string | null
	created_at: string
	party: {
		slug: string | null
	} | null
}

export async function getOrganizationBySlug(slug: string): Promise<OrganizationBySlugRow | null> {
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
		.eq('party.slug', slug)
		.eq('party.kind', 'ORGANIZATION')
		.single()

	if (error) throw error
	return data as unknown as OrganizationBySlugRow
}

export async function createOrganization(data: CreateOrganizationData, userId: string) {
	const supabase = await createClient()

	// Generate slug
	const partySlug = `org-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

	// Use a database function to ensure atomic transaction
	const { data: result, error } = await supabase.rpc('create_organization_with_owner', {
		p_legal_name: data.legal_name,
		p_party_slug: partySlug,
		p_user_id: userId,
		p_trade_name: data.trade_name || null,
		p_notes: data.description || null,
	})

	if (error) throw error

	// The function returns an array, so we need the first result
	const orgData = result[0]

	return {
		party_id: orgData.party_id,
		legal_name: orgData.legal_name,
		trade_name: orgData.trade_name,
		notes: orgData.notes,
		created_at: orgData.created_at,
		slug: orgData.party_slug,
		role_slug: orgData.role_slug,
	}
}
