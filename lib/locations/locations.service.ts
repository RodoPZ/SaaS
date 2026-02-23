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
	DeleteLocationInput,
	ListLocationsByOrgIdOutputSchema,
	LocationOutSchema,
	ShowLocationInput,
	UpdateLocationInput,
	UpdateLocationOutputSchema,
} from '@/lib/locations/locations.dtos'
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { BadRequestError, ERROR_CODES } from '@/lib/shared/errors'
import { ForbiddenError } from '@casl/ability'
import type { PostgrestError } from '@supabase/supabase-js'
import { NotFoundError } from '../shared/errors'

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

export async function showLocationService(input: ShowLocationInput) {
	const ability = await getAbilityFor(input.orgId, input.locationId)
	ForbiddenError.from(ability).throwUnlessCan('read', { __type: 'location', locationId: input.locationId })

	const rawLocation = await showLocationRepo(input.locationId)
	if (!rawLocation) throw new NotFoundError()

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

	try {
		const locationData = await createLocationRepo(input.orgId, {
			name: input.name,
			kind: input.kind,
			timezone: input.timezone,
			code: input.code,
		})

		if (!locationData) throw new NotFoundError()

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
	} catch (error) {
		// Inline mapping — same pattern as roles/categories services
		if (typeof error === 'object' && error !== null && 'code' in error) {
			const rpcError = error as PostgrestError

			if (rpcError.code === '23505') {
				throw new BadRequestError('Location with same code already exists', ERROR_CODES.DUPLICATED_RESOURCE)
			}
		}

		throw error instanceof Error ? error : new Error('Internal server error')
	}
}

export async function updateLocationService(input: UpdateLocationInput) {
	const ability = await getAbilityFor(input.orgId, input.locationId)
	ForbiddenError.from(ability).throwUnlessCan('write', { __type: 'location', locationId: input.locationId })

	// Get raw location data from repository
	const rawLocation = await updateLocationRepo(input.locationId, {
		name: input.name,
		kind: input.kind,
		timezone: input.timezone,
		code: input.code,
	})

	if (!rawLocation) throw new NotFoundError()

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

export async function deleteLocationService(input: DeleteLocationInput): Promise<void> {
	const ability = await getAbilityFor(input.orgId, input.locationId)
	ForbiddenError.from(ability).throwUnlessCan('write', { __type: 'location', locationId: input.locationId })

	const { deleted } = await deleteLocationRepo(input.locationId)
	if (!deleted) throw new NotFoundError()
}
