// app/orgs/[orgSlug]/locations/actions.ts
'use server'

import {
	CreateLocationInputSchema,
	CreateLocationOutput,
	DeleteLocationInputSchema,
	ListLocationsByOrgIdOutput,
	LocationOut,
	ShowLocationInputSchema,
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

export async function showLocationAction(input: unknown) {
	return runAction<LocationOut, typeof ShowLocationInputSchema>(ShowLocationInputSchema, input, (parsedInput) =>
		showLocationService(parsedInput)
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

export async function deleteLocationAction(input: unknown) {
	return runAction<void, typeof DeleteLocationInputSchema>(DeleteLocationInputSchema, input, (parsedInput) =>
		deleteLocationService(parsedInput)
	)
}
