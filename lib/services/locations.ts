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
import { getAbilityFor } from '../casl/buildAbility.server'
import { ForbiddenError, ParameterMissingError, ValidationError } from '../errors'

export async function listLocationsService(orgId: string) {
	if (!orgId) throw new ParameterMissingError('orgId')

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
	const parsedOutput = ListLocationsByOrgIdOutputSchema.safeParse(mappedLocations)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}

export async function showLocationService(locationId: string) {
	if (!locationId) throw new ParameterMissingError('locationId')
	const ability = await getAbilityFor(locationId)
	if (!ability.can('read', 'location', locationId)) throw new ForbiddenError()

	const rawLocation = await showLocation(locationId)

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
	const parsedOutput = LocationOutSchema.safeParse(mappedLocation)
	if (!parsedOutput.success) throw new ValidationError(parsedOutput.error.issues[0].path.join('.'))
	return parsedOutput.data
}

export async function createLocationService(input: CreateLocationInput) {
	const ability = await getAbilityFor(input.orgId)
	if (!ability.can('write', 'location')) throw new ForbiddenError()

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
	const validatedOutput = CreateLocationOutputSchema.safeParse(mapped)
	if (!validatedOutput.success) throw new ValidationError(validatedOutput.error.issues[0].path.join('.'))
	return validatedOutput.data
}

export async function updateLocationService(input: UpdateLocationInput) {
	const ability = await getAbilityFor(input.locationId)
	if (!ability.can('write', 'location', input.locationId)) throw new ForbiddenError()

	// Get raw location data from repository
	const rawLocation = await updateLocation(input.locationId, {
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

	const validatedOutput = UpdateLocationOutputSchema.safeParse(mappedLocation)
	if (!validatedOutput.success) throw new ValidationError(validatedOutput.error.issues[0].path.join('.'))
	return validatedOutput.data
}

export async function deleteLocationService(locationId: string): Promise<void> {
	const ability = await getAbilityFor(locationId)
	if (!ability.can('write', 'location')) throw new ForbiddenError()

	deleteLocation(locationId)
}
