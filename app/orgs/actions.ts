// app/orgs/actions.ts
'use server'

import { OrganizationIdSchema, OrganizationOut } from '@/lib/organizations/organizations.dtos'
import { showOrganizationService } from '@/lib/organizations/organizations.service'
import { runAction } from '@/lib/shared/actions/actionWrapper'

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
