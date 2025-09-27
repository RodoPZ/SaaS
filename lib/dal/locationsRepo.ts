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
