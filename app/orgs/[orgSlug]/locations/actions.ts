// app/orgs/[orgSlug]/locations/actions.ts
'use server'

import {
	CreateLocationInputSchema,
	CreateLocationOutput,
	ListLocationsByOrgIdOutput,
	LocationIdSchema,
	LocationOut,
	UpdateLocationInputSchema,
	UpdateLocationOutput,
} from '@/lib/locations/locations.dtos'
import {
	createLocationService,
	deleteLocationService,
	listLocationsService,
	showLocationService,
	updateLocationService,
} from '@/lib/locations/locations.service'
import { OrganizationIdSchema } from '@/lib/organizations/organizations.dtos'
import { runAction } from '@/lib/shared/actions/actionWrapper'

export async function listLocationsAction(orgId: unknown) {
	return runAction<ListLocationsByOrgIdOutput, typeof OrganizationIdSchema>(
		OrganizationIdSchema,
		orgId,
		(parsedOrgId) => listLocationsService(parsedOrgId)
	)
}

export async function showLocationAction(locationId: unknown) {
	return runAction<LocationOut, typeof LocationIdSchema>(LocationIdSchema, locationId, (parsedLocationId) =>
		showLocationService(parsedLocationId)
	)
}

export async function createLocationAction(locationData: unknown) {
	return runAction<CreateLocationOutput, typeof CreateLocationInputSchema>(
		CreateLocationInputSchema,
		locationData,
		(parsedLocationData) => createLocationService(parsedLocationData)
	)
}

export async function updateLocationAction(locationData: unknown) {
	return runAction<UpdateLocationOutput, typeof UpdateLocationInputSchema>(
		UpdateLocationInputSchema,
		locationData,
		(parsedLocationData) => updateLocationService(parsedLocationData)
	)
}

export async function deleteLocationAction(locationId: unknown) {
	return runAction<void, typeof LocationIdSchema>(LocationIdSchema, locationId, (parsedLocationId) =>
		deleteLocationService(parsedLocationId)
	)
}
