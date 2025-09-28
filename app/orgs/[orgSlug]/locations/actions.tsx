// app/orgs/[orgSlug]/locations/actions.ts
'use server'

import { CreateLocationInputSchema, GetLocationsByOrgSlugInputSchema } from '@/lib/dtos/locations'
import { createLocationService, getLocationsByOrgSlugService } from '@/lib/services/locations'

export async function getLocationsByOrgSlug(orgSlug: string) {
	// Parse and validate input
	const input = GetLocationsByOrgSlugInputSchema.parse({ orgSlug })

	// Call service
	return getLocationsByOrgSlugService(input)
}

export async function createLocation(locationData: {
	orgSlug: string
	name: string
	kind: 'STORE' | 'WAREHOUSE' | 'OFFICE' | 'KIOSK'
	timezone?: string
	code?: string
}) {
	// Parse and validate input
	const input = CreateLocationInputSchema.parse(locationData)

	// Call service
	return createLocationService(input)
}
