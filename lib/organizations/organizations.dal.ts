// lib/organizations/organizations.dal.ts
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { NotFoundError } from '@/lib/shared/errors'
import { createClient } from '@/lib/shared/supabase/server'
import { Database } from '@/lib/shared/types/database'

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
export async function showOrganizationByIdRepo(orgId: OrganizationId): Promise<OrganizationWithParty> {
	const supabase = await createClient()

	const { data, error } = await supabase
		.from('organizations')
		.select(
			`
			party_id,
			legal_name,
			trade_name,
			created_at,
			party:party!party_id (
				slug
			)
		`
		)
		.eq('party_id', orgId)
		.maybeSingle()
		.overrideTypes<OrganizationWithParty>()

	if (error) throw error
	if (!data) throw new NotFoundError()

	return data
}
