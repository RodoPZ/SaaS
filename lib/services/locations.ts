// lib/services/locations.ts
import {
	createLocation,
	deleteLocation,
	listLocationsByOrgId,
	showLocation,
	updateLocation,
} from '@/lib/dal/locationsRepo'
import {
	CreateLocationInput,
	CreateLocationOutputSchema,
	ListLocationsByOrgIdOutputSchema,
	LocationOutSchema,
	UpdateLocationInput,
	UpdateLocationOutputSchema,
} from '@/lib/dtos/locations'
import { ForbiddenError } from '@casl/ability'
import { getAbilityFor } from '../casl/buildAbility.server'

export async function listLocationsService(orgId: string) {
	const rawLocations = await listLocationsByOrgId(orgId)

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

export async function showLocationService(locationId: string) {
	const ability = await getAbilityFor(locationId)
	ForbiddenError.from(ability).throwUnlessCan('read', 'location', locationId)

	const rawLocation = await showLocation(locationId)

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
	return LocationOutSchema.parse(mappedLocation)
}

export async function createLocationService(input: CreateLocationInput) {
	const ability = await getAbilityFor(input.orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'location')

	const locationData = await createLocation(input.orgId, {
		name: input.name,
		kind: input.kind,
		timezone: input.timezone,
		code: input.code,
	})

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

export async function updateLocationService(input: UpdateLocationInput) {
	const ability = await getAbilityFor(input.locationId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'location', input.locationId)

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

export async function deleteLocationService(locationId: string): Promise<void> {
	const ability = await getAbilityFor(locationId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'location')

	deleteLocation(locationId)
}
