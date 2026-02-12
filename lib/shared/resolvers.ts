// lib/resolvers.ts
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'
import { notFound } from 'next/navigation'

type PartyRow = Database['public']['Tables']['party']['Row']
type UsersRow = Database['public']['Tables']['users']['Row']

async function resolvePartyIdBySlug(slug: string, kind?: PartyRow['kind']): Promise<string> {
	const supabase = await createClient()

	let partyQuery = supabase.from('party').select('id, kind').eq('slug', slug).limit(1)
	if (kind) partyQuery = partyQuery.eq('kind', kind)

	const { data, error } = await partyQuery.maybeSingle()
	if (error) throw error
	if (!data?.id) notFound()

	return data.id
}

export async function resolveOrgIdBySlug(orgSlug: string): Promise<string> {
	return resolvePartyIdBySlug(orgSlug, 'ORGANIZATION')
}

export async function resolveLocationIdBySlug(locationSlug: string): Promise<string> {
	return resolvePartyIdBySlug(locationSlug, 'LOCATION')
}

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

export async function resolveCategoryIdBySlug(orgId: string, categorySlug: string): Promise<string> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('product_categories')
		.select('id')
		.eq('organization_party_id', orgId)
		.eq('slug', categorySlug)
		.limit(1)
		.maybeSingle()

	if (error) throw error
	if (!data?.id) notFound()

	return data.id
}

export async function resolveProductIdBySlug(orgId: string, productSlug: string): Promise<string> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('products')
		.select('id')
		.eq('organization_party_id', orgId)
		.eq('slug', productSlug)
		.limit(1)
		.maybeSingle()

	if (error) throw error
	if (!data?.id) notFound()

	return data.id
}
