// lib/dal/organizationsRepo.ts
import { createClient } from '@/lib/supabase/server'
import { NotFoundError } from '../errors'
import { Database } from '../types/database'

/**
 * # Checklist
 * - [ ] Define all necesary types for the query using Supabase Database types
 * - [ ] Make sure there is a RLS policy that protects the table
 * - [ ] Get data from the database
 * - [ ] Throw a not found error if the query returns null
 * - [ ] Throw a general error if the query fails
 * - [ ] Return the raw data
 */

type OrganizationRow = Database['public']['Tables']['organizations']['Row']
type PartyRow = Database['public']['Tables']['party']['Row']

type OrganizationWithParty = Pick<OrganizationRow, 'party_id' | 'legal_name' | 'trade_name' | 'created_at'> & {
	party: Pick<PartyRow, 'slug'> | null
}

/**
 * * Protected by RLS on organizations table (details) + party table (slug)
 *
 * @param orgId
 * @returns
 */
export async function showOrganizationById(orgId: string): Promise<OrganizationWithParty> {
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
		.maybeSingle()

	if (!data) throw new NotFoundError()
	if (error) throw new Error()

	return data as unknown as OrganizationWithParty
}
