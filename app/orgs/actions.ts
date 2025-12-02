// app/orgs/actions.ts
'use server'

import { ActionResponse, response } from '@/lib/actions/response'
import { OrganizationOut } from '@/lib/dtos/organizations'
import { showOrganizationService } from '@/lib/services/organizations'

/**
 * # Checklist
 * - [ ] Make sure the frontend is sending the correct data
 * - [ ] Call the service
 * # in the Frontend:
 * - [ ] if the service returns null, return a not found error
 * - [ ] if the service returns an error, return a bad request error
 */

/**
 * # Protect null with not found
 *
 * @param orgId
 * @returns
 */

export async function showOrganizationSafe(orgId: string): Promise<ActionResponse<OrganizationOut>> {
	try {
		const organization = await showOrganizationService(orgId)
		return response<OrganizationOut>(organization)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function showOrganization(orgSlug: string): Promise<OrganizationOut> {
	const { data, error } = await showOrganizationSafe(orgSlug)
	if (error) throw error
	return data
}
