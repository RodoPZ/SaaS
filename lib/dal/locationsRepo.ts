// lib/dal/locationsRepo.ts
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'

type LocationRow = Database['public']['Tables']['locations']['Row']

export async function getLocationsByOrgSlug(orgSlug: string): Promise<(LocationRow & { party?: { slug: string } })[]> {
	const supabase = await createClient()

	// First resolve org slug to party_id
	const { data: orgParty, error: orgPartyError } = await supabase
		.from('party')
		.select('id')
		.eq('slug', orgSlug)
		.eq('kind', 'ORGANIZATION')
		.single()

	if (orgPartyError) throw orgPartyError
	if (!orgParty) return []

	// Get locations for the organization with party slug
	const { data: locations, error: locationsError } = await supabase
		.from('locations')
		.select(
			`
			*,
			party!party_id (
				slug
			)
		`
		)
		.eq('organization_party_id', orgParty.id)
		.order('name')

	if (locationsError) throw locationsError

	// Supabase returns null for empty results, so ensure we return an empty array
	return locations || []
}

type CreateLocationData = {
	name: string
	kind: 'STORE' | 'WAREHOUSE' | 'OFFICE' | 'KIOSK'
	timezone?: string
	code?: string
}

export async function createLocation(data: CreateLocationData, orgSlug: string) {
	const supabase = await createClient()

	// First resolve org slug to party_id
	const { data: orgParty, error: orgPartyError } = await supabase
		.from('party')
		.select('id')
		.eq('slug', orgSlug)
		.eq('kind', 'ORGANIZATION')
		.single()

	if (orgPartyError) throw orgPartyError
	if (!orgParty) throw new Error('Organization not found')

	// Call the RPC function to create location atomically
	const { data: result, error: rpcError } = await supabase.rpc('create_location', {
		p_org_party_id: orgParty.id,
		p_name: data.name,
		p_kind: data.kind,
		p_code: data.code || null,
		p_timezone: data.timezone || null,
		p_is_public: true, // Default to public
		p_slug: null, // Let the function generate the slug
	})

	if (rpcError) throw rpcError

	// The RPC returns an array, get the first result
	const locationData = result[0]

	return {
		party_id: locationData.location_party_id,
		slug: locationData.slug,
		name: locationData.name,
		kind: locationData.kind,
		code: data.code || null,
		timezone: null,
		is_public: true,
	}
}
