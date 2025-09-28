// app/orgs/[orgId]/users/[userSlug]/permissions/actions.ts
'use server'

import { GetLocationsByOrgSlugInputSchema } from '@/lib/dtos/locations'
import { getLocationsByOrgSlugService } from '@/lib/services/locations'

export async function getLocationsByOrgSlug(orgSlug: string) {
	// Parse and validate input
	const input = GetLocationsByOrgSlugInputSchema.parse({ orgSlug })

	// Call service
	return getLocationsByOrgSlugService(input)
}
