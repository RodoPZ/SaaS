// lib/locations/locations.service.ts
import {
	createLocationRepo,
	deleteLocationRepo,
	listLocationsByOrgIdRepo,
	showLocationRepo,
	updateLocationRepo,
} from '@/lib/locations/locations.dal'
import {
	CreateLocationInput,
	CreateLocationOutputSchema,
	ListLocationsByOrgIdOutputSchema,
	LocationId,
	LocationOutSchema,
	UpdateLocationInput,
	UpdateLocationOutputSchema,
} from '@/lib/locations/locations.dtos'
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { ForbiddenError } from '@/lib/shared/errors'

export async function listLocationsService(orgId: OrganizationId) {
	const rawLocations = await listLocationsByOrgIdRepo(orgId)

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

export async function showLocationService(locationId: LocationId) {
	const ability = await getAbilityFor(locationId)
	if (!ability.can('read', 'location', locationId)) throw new ForbiddenError()

	const rawLocation = await showLocationRepo(locationId)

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
	if (!ability.can('write', 'location')) throw new ForbiddenError()

	const locationData = await createLocationRepo(input.orgId, {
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
	if (!ability.can('write', 'location', input.locationId)) throw new ForbiddenError()

	// Get raw location data from repository
	const rawLocation = await updateLocationRepo(input.locationId, {
		name: input.name,
		kind: input.kind,
		timezone: input.timezone,
		code: input.code,
	})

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

	return UpdateLocationOutputSchema.parse(mappedLocation)
}

export async function deleteLocationService(locationId: LocationId): Promise<void> {
	const ability = await getAbilityFor(locationId)
	if (!ability.can('write', 'location')) throw new ForbiddenError()

	await deleteLocationRepo(locationId)
}
