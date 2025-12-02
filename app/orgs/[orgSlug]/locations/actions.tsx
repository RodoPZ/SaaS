// app/orgs/[orgSlug]/locations/actions.ts
'use server'

import { response } from '@/lib/actions/response'
import {
	CreateLocationInputSchema,
	CreateLocationOutput,
	ListLocationsByOrgIdOutput,
	LocationOut,
	UpdateLocationInputSchema,
	UpdateLocationOutput,
	type LocationKind,
} from '@/lib/dtos/locations'
import { ValidationError } from '@/lib/errors'
import {
	createLocationService,
	deleteLocationService,
	listLocationsService,
	showLocationService,
	updateLocationService,
} from '@/lib/services/locations'

export async function listLocationsSafe(orgId: string) {
	try {
		const locations = await listLocationsService(orgId)
		return response<ListLocationsByOrgIdOutput>(locations)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function listLocations(orgId: string) {
	const { data, error } = await listLocationsSafe(orgId)
	if (error) throw error
	return data
}

export async function showLocationSafe(locationId: string) {
	try {
		const location = await showLocationService(locationId)
		return response<LocationOut>(location)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function showLocation(locationId: string) {
	const { data, error } = await showLocationSafe(locationId)
	if (error) throw error
	return data
}

export async function createLocationSafe(locationData: {
	orgId: string
	name: string
	kind: LocationKind
	timezone?: string
	code?: string
}) {
	// Parse and validate input
	try {
		const parsedInput = CreateLocationInputSchema.safeParse(locationData)
		if (!parsedInput.success) throw new ValidationError(parsedInput.error.issues[0].path.join('.'))

		// Call service
		const result = await createLocationService(parsedInput.data)
		return response<CreateLocationOutput>(result)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function updateLocationSafe(locationData: {
	locationId: string
	name: string
	kind: LocationKind
	timezone?: string
	code?: string
}) {
	try {
		// Parse and validate input
		const parsedInput = UpdateLocationInputSchema.safeParse(locationData)
		if (!parsedInput.success) throw new ValidationError(parsedInput.error.issues[0].path.join('.'))

		// Call service
		const result = await updateLocationService(parsedInput.data)
		return response<UpdateLocationOutput>(result)
	} catch (error) {
		const err = error instanceof Error ? error : new Error()
		return response(err)
	}
}

export async function deleteLocation(locationId: string) {
	deleteLocationService(locationId)
}
