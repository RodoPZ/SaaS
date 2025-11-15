// lib/services/organizations.ts
import { showOrganizationById } from '@/lib/dal/organizationsRepo'
import { OrganizationOut, OrganizationOutSchema } from '@/lib/dtos/organizations'
import { ParameterMissingError, ValidationError } from '../errors'

/**
 * # Checklist
 * - [ ] Check permissions with casl if necessary, return forbidden if user is not authorized to access the resource
 * - [ ] Get data with the DAL
 * - [ ] Return notFound if single object or array of objects is empty
 * - [ ] catch, intercept and return proper errors
 * - [ ] Map raw data to output format that extends the schema
 * - [ ] Validate output against DTO to guarantee shape
 */

/**
 * * No need to check casl permissions, RLS protects the table
 *
 * @param orgId
 * @returns
 */
export async function showOrganizationService(orgId: string): Promise<OrganizationOut> {
	if (!orgId) throw new ParameterMissingError('orgId')

	const rawData = await showOrganizationById(orgId)

	// Map raw data to output format that extends OrganizationOutSchema
	const mapped = {
		id: rawData.party_id,
		name: rawData.trade_name ?? rawData.legal_name ?? 'Unnamed Organization',
		slug: rawData.party?.slug ?? null,
	}

	// Validate output against DTO to guarantee shape
	const parsedOutput = OrganizationOutSchema.safeParse(mapped)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}
