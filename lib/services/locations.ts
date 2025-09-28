// lib/services/locations.ts
import { createLocation, getLocationsByOrgSlug } from '@/lib/dal/locationsRepo'
import {
	CreateLocationInput,
	CreateLocationOutputSchema,
	GetLocationsByOrgSlugInput,
	GetLocationsByOrgSlugOutputSchema,
} from '@/lib/dtos/locations'

export async function getLocationsByOrgSlugService(input: GetLocationsByOrgSlugInput) {
	// Get raw data from repository (now includes party info)
	const rawLocations = await getLocationsByOrgSlug(input.orgSlug)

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
	return GetLocationsByOrgSlugOutputSchema.parse(mappedLocations)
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
		input.orgSlug
	)

	// Map to output format
	const mapped = {
		id: locationData.party_id,
		name: locationData.name,
		slug: locationData.slug,
		kind: locationData.kind,
		code: locationData.code,
		timezone: input.timezone, // Use the input timezone
		is_public: locationData.is_public,
	}

	// Validate output against DTO to guarantee shape
	return CreateLocationOutputSchema.parse(mapped)
}
