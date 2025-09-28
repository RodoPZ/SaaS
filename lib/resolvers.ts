// lib/resolvers.ts
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'

type PartyRow = Database['public']['Tables']['party']['Row']
type UsersRow = Database['public']['Tables']['users']['Row']

/** Generic party resolver by slug (+ optional kind filter) */
async function resolvePartyIdBySlug(slug: string, kind?: PartyRow['kind']): Promise<string | null> {
	const supabase = await createClient()
	let partyQuery = supabase.from('party').select('id, kind').eq('slug', slug).limit(1)
	if (kind) partyQuery = partyQuery.eq('kind', kind)
	const { data, error } = await partyQuery.maybeSingle()
	if (error) throw error
	return data?.id ?? null
}

/** Organization: slug -> party_id */
export async function resolveOrgIdBySlug(orgSlug: string): Promise<string> {
	const id = await resolvePartyIdBySlug(orgSlug, 'ORGANIZATION')
	if (!id) throw new Error(`Organization not found: ${orgSlug}`)
	return id
}

/** User: slug -> user.id (via party) */
export async function resolveUserIdBySlug(userSlug: string): Promise<string> {
	const supabase = await createClient()
	const partyId = await resolvePartyIdBySlug(userSlug, 'PERSON')
	if (!partyId) throw new Error(`User (party) not found: ${userSlug}`)

	const { data, error } = await supabase
		.from('users')
		.select('id')
		.eq('party_id', partyId)
		.limit(1)
		.maybeSingle<Pick<UsersRow, 'id'>>()

	if (error) throw error
	if (!data?.id) throw new Error(`User row not found for party ${partyId}`)
	return data.id
}

/** Location: slug -> party_id */
export async function resolveLocationIdBySlug(locationSlug: string): Promise<string> {
	const partyId = await resolvePartyIdBySlug(locationSlug, 'LOCATION')
	if (!partyId) throw new Error(`Location not found: ${locationSlug}`)
	return partyId
}
