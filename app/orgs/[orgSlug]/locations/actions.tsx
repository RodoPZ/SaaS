// app/orgs/[orgSlug]/locations/actions.ts
'use server'

import { CreateLocationInputSchema, ListLocationsByOrgIdInputSchema } from '@/lib/dtos/locations'
import { createLocationService, getLocationsByOrgIdService } from '@/lib/services/locations'

export async function getLocationsByOrgId(orgId: string) {
	// Parse and validate input
	const input = ListLocationsByOrgIdInputSchema.parse({ orgId })

	// Call service
	return getLocationsByOrgIdService(input)
}

export async function createLocation(locationData: {
	orgId: string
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
