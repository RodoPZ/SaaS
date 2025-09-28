// lib/resolvers.ts
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'
import { notFound } from 'next/navigation'

type PartyRow = Database['public']['Tables']['party']['Row']
type UsersRow = Database['public']['Tables']['users']['Row']

/** Generic party resolver by slug (+ optional kind filter) */
async function resolvePartyIdBySlug(slug: string, kind?: PartyRow['kind']): Promise<string> {
	const supabase = await createClient()

	let partyQuery = supabase.from('party').select('id, kind').eq('slug', slug).limit(1)
	if (kind) partyQuery = partyQuery.eq('kind', kind)

	const { data, error } = await partyQuery.maybeSingle()
	if (error) throw error
	if (!data?.id) notFound()

	return data.id
}

/** Organization: slug -> party_id */
export async function resolveOrgIdBySlug(orgSlug: string): Promise<string> {
	return await resolvePartyIdBySlug(orgSlug, 'ORGANIZATION')
}

/** User: slug -> user.id (via party) */
export async function resolveUserIdBySlug(userSlug: string): Promise<string> {
	const supabase = await createClient()
	const partyId = await resolvePartyIdBySlug(userSlug, 'PERSON')

	const { data, error } = await supabase
		.from('users')
		.select('id')
		.eq('party_id', partyId)
		.limit(1)
		.maybeSingle<Pick<UsersRow, 'id'>>()

	if (error) throw error
	if (!data?.id) notFound()
	return data.id
}

/** Location: slug -> party_id */
export async function resolveLocationIdBySlug(locationSlug: string): Promise<string> {
	return await resolvePartyIdBySlug(locationSlug, 'LOCATION')
}
