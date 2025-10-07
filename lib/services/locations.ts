// lib/services/locations.ts
import { createLocation, listLocationsByOrgId, showLocation, updateLocation } from '@/lib/dal/locationsRepo'
import {
	CreateLocationInput,
	CreateLocationOutputSchema,
	ListLocationsByOrgIdInput,
	ListLocationsByOrgIdOutputSchema,
	LocationOutSchema,
	UpdateLocationInput,
	UpdateLocationOutputSchema,
} from '@/lib/dtos/locations'

export async function listLocationsService(input: ListLocationsByOrgIdInput) {
	// Get raw data from repository (now includes party info)
	const rawLocations = await listLocationsByOrgId(input.orgId)

	// Transform raw database structure to business objects
	const mappedLocations = rawLocations.map((location) => ({
		id: location.party_id,
		name: location.name,
		slug: location.party?.slug,
		kind: location.kind,
		code: location.code,
		timezone: location.timezone,
		is_public: location.is_public,
	}))

	// Validate output against DTO to guarantee shape
	return ListLocationsByOrgIdOutputSchema.parse(mappedLocations)
}

export async function createLocationService(input: CreateLocationInput) {
	// (If you have CASL checks, do them here)
	const locationData = await createLocation(
		{
			name: input.name,
			kind: input.kind,
			timezone: input.timezone,
			code: input.code,
		},
		input.orgId
	)

	// Map to output format
	const mapped = {
		id: locationData.location_party_id,
		name: locationData.name,
		slug: locationData.slug,
		kind: locationData.kind,
		code: locationData.code,
		timezone: locationData.timezone,
		is_public: locationData.is_public,
	}

	// Validate output against DTO to guarantee shape
	return CreateLocationOutputSchema.parse(mapped)
}

export async function showLocationService(locationId: string) {
	// Get raw location data from repository
	const rawLocation = await showLocation(locationId)

	if (!rawLocation) {
		return null
	}

	// Transform raw database structure to business objects
	const mappedLocation = {
		id: rawLocation.party_id,
		name: rawLocation.name,
		slug: rawLocation.party?.slug,
		kind: rawLocation.kind,
		code: rawLocation.code,
		timezone: rawLocation.timezone,
		is_public: rawLocation.is_public,
	}

	// Validate output against DTO to guarantee shape
	return LocationOutSchema.parse(mappedLocation)
}

export async function updateLocationService(input: UpdateLocationInput) {
	// Get raw location data from repository
	const rawLocation = await updateLocation(input.locationId, {
		name: input.name,
		kind: input.kind,
		timezone: input.timezone,
		code: input.code,
	})

	if (!rawLocation) return null

	// Transform raw database structure to business objects
	const mappedLocation = {
		id: rawLocation.party_id,
		name: rawLocation.name,
		slug: rawLocation.party?.slug,
		kind: rawLocation.kind,
		code: rawLocation.code,
		timezone: rawLocation.timezone,
		is_public: rawLocation.is_public,
	}

	// Validate output against DTO to guarantee shape
	return UpdateLocationOutputSchema.parse(mappedLocation)
}
