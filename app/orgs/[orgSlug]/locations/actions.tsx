// app/orgs/[orgSlug]/locations/actions.ts
'use server'

import {
	CreateLocationInputSchema,
	ListLocationsByOrgIdInputSchema,
	UpdateLocationInputSchema,
	type LocationKind,
} from '@/lib/dtos/locations'
import {
	createLocationService,
	listLocationsService,
	showLocationService,
	updateLocationService,
} from '@/lib/services/locations'

export async function listLocations(orgId: string) {
	// Parse and validate input
	const input = ListLocationsByOrgIdInputSchema.parse({ orgId })

	// Call service
	return listLocationsService(input)
}

export async function createLocation(locationData: {
	orgId: string
	name: string
	kind: LocationKind
	timezone?: string
	code?: string
}) {
	// Parse and validate input
	const input = CreateLocationInputSchema.parse(locationData)

	// Call service
	return createLocationService(input)
}

export async function updateLocation(locationData: {
	locationId: string
	name: string
	kind: LocationKind
	timezone?: string
	code?: string
}) {
	// Parse and validate input
	const input = UpdateLocationInputSchema.parse(locationData)

	// Call service
	return updateLocationService(input)
}

export async function showLocation(locationId: string) {
	return showLocationService(locationId)
}
