// lib/resolvers.ts
import { NotFoundError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'
import { notFound } from 'next/navigation'

type PartyRow = Database['public']['Tables']['party']['Row']
type UsersRow = Database['public']['Tables']['users']['Row']

// Return type - mutually exclusive: either success with id, or error
export type ResolverResult = { id: string; error: null } | { id: null; error: Error }

/** Generic party resolver by slug (+ optional kind filter) */
async function resolvePartyIdBySlug(slug: string, kind?: PartyRow['kind']): Promise<ResolverResult> {
	const supabase = await createClient()

	let partyQuery = supabase.from('party').select('id, kind').eq('slug', slug).limit(1)

	if (kind) partyQuery = partyQuery.eq('kind', kind)

	const { data, error } = await partyQuery.maybeSingle()

	// Infrastructure error → return
	if (error) return { id: null, error: new Error() }

	// Not found → domain error
	if (!data?.id) {
		return { id: null, error: new NotFoundError() }
	}

	return { id: data.id, error: null }
}

/** Organization: slug -> party_id */
export async function resolveOrgIdBySlugSafe(orgSlug: string): Promise<ResolverResult> {
	return resolvePartyIdBySlug(orgSlug, 'ORGANIZATION')
}

export async function resolveOrgIdBySlug(orgSlug: string): Promise<string> {
	const { id, error } = await resolveOrgIdBySlugSafe(orgSlug)
	if (error) {
		if (error instanceof NotFoundError) {
			return notFound()
		} else {
			throw new Error(error.message)
		}
	}
	return id
}

/** User: slug -> user.id (via party) */
export async function resolveUserIdBySlugSafe(userSlug: string): Promise<ResolverResult> {
	const supabase = await createClient()

	const party = await resolvePartyIdBySlug(userSlug, 'PERSON')
	if (party.error) return party

	const { data, error } = await supabase
		.from('users')
		.select('id')
		.eq('party_id', party.id!)
		.limit(1)
		.maybeSingle<Pick<UsersRow, 'id'>>()

	if (error) return { id: null, error: new Error() }
	if (!data?.id) return { id: null, error: new NotFoundError() }

	return { id: data.id, error: null }
}

export async function resolveUserIdBySlug(userSlug: string): Promise<string> {
	const { id, error } = await resolveUserIdBySlugSafe(userSlug)
	if (error) {
		if (error instanceof NotFoundError) {
			return notFound()
		} else {
			throw new Error(error.message)
		}
	}
	return id
}

/** Location: slug -> party_id */
export async function resolveLocationIdBySlugSafe(locationSlug: string): Promise<ResolverResult> {
	return resolvePartyIdBySlug(locationSlug, 'LOCATION')
}

export async function resolveLocationIdBySlug(locationSlug: string): Promise<string> {
	const { id, error } = await resolveLocationIdBySlugSafe(locationSlug)
	if (error) {
		if (error instanceof NotFoundError) {
			return notFound()
		} else {
			throw new Error(error.message)
		}
	}
	return id
}
