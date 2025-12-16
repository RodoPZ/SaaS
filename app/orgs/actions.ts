// app/orgs/actions.ts
'use server'

import { runAction } from '@/lib/actions/actionWrapper'
import { OrganizationIdSchema, OrganizationOut } from '@/lib/dtos/organizations'
import { showOrganizationService } from '@/lib/services/organizations'

/**
 * # Checklist
 * - [ ] Make sure the frontend is sending the correct data
 * - [ ] Call the service
 * - [ ] use response function to return the data or error
 */

/**
 *
 * @param orgId
 * @returns
 */

export async function showOrganizationAction(orgId: unknown) {
	return runAction<OrganizationOut, typeof OrganizationIdSchema>(OrganizationIdSchema, orgId, (parsedOrgId) =>
		showOrganizationService(parsedOrgId)
	)
}
