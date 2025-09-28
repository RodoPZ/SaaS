// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import { GetLocationsByOrgIdInputSchema } from '@/lib/dtos/locations'
import { getLocationsByOrgIdService } from '@/lib/services/locations'

export async function getLocationsByOrgId(orgId: string) {
	// Parse and validate input
	const input = GetLocationsByOrgIdInputSchema.parse({ orgId })

	// Call service
	return getLocationsByOrgIdService(input)
}
