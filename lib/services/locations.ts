// lib/services/locations.ts
import { getLocationsByOrgSlug } from '@/lib/dal/locationsRepo'
import { GetLocationsByOrgSlugInput, GetLocationsByOrgSlugOutputSchema } from '@/lib/dtos/locations'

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
