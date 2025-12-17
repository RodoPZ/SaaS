// lib/organizations/organizations.service.ts
import { showOrganizationByIdRepo } from '@/lib/organizations/organizations.dal'
import { OrganizationId, OrganizationOut, OrganizationOutSchema } from '@/lib/organizations/organizations.dtos'
import { NotFoundError } from '../shared/errors'

/**
 * # Checklist
 * - [ ] Check permissions with casl if necessary, return forbidden if user is not authorized to access the resource
 * - [ ] Get data with the DAL
 * - [ ] Map raw data to output format that extends the schema
 * - [ ] Validate output against DTO to guarantee shape
 */

/**
 * * No need to check casl permissions, RLS protects the table
 *
 * @param orgId
 * @returns
 */
export async function showOrganizationService(orgId: OrganizationId): Promise<OrganizationOut> {
	const rawData = await showOrganizationByIdRepo(orgId)

	if (!rawData) throw new NotFoundError()

	// Map raw data to output format that extends OrganizationOutSchema
	const mapped = {
		id: rawData.party_id,
		name: rawData.trade_name ?? rawData.legal_name ?? 'Unnamed Organization',
		slug: rawData.party?.slug,
	}

	// Validate output against DTO to guarantee shape
	return OrganizationOutSchema.parse(mapped)
}
