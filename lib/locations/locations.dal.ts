// lib/locations/locations.dal.ts
import { LOCATION_KINDS, LocationId } from '@/lib/locations/locations.dtos'
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { NotFoundError } from '@/lib/shared/errors'
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'

type LocationRow = Database['public']['Tables']['locations']['Row']

export async function listLocationsByOrgIdRepo(
	orgId: OrganizationId
): Promise<(LocationRow & { party?: { slug: string } })[]> {
	const supabase = await createClient()

	// Get locations for the organization with party slug
	const { data: locations, error: locationsError } = await supabase
		.from('locations')
		.select(
			`
			*,
			party!party_id (
				slug
			)
		`
		)
		.eq('organization_party_id', orgId)
		.order('name')

	if (locationsError) throw locationsError

	// Supabase returns null for empty results, so ensure we return an empty array
	return locations || []
}

export async function showLocationRepo(locationId: LocationId): Promise<LocationRow & { party?: { slug: string } }> {
	const supabase = await createClient()

	// Get location with party slug
	const { data: location, error: locationError } = await supabase
		.from('locations')
		.select(
			`
			*,
			party!party_id (
				slug
			)
		`
		)
		.eq('party_id', locationId)
		.maybeSingle()

	if (locationError) throw locationError
	if (!location) throw new NotFoundError()

	return location
}

type CreateLocationData = {
	name: string
	kind: (typeof LOCATION_KINDS)[number]
	timezone?: string
	code?: string
}

export async function createLocationRepo(orgId: OrganizationId, data: CreateLocationData) {
	const supabase = await createClient()

	// Call the RPC function to create location atomically
	const { data: result, error: rpcError } = await supabase.rpc('create_location', {
		p_org_party_id: orgId,
		p_name: data.name,
		p_kind: data.kind,
		p_code: data.code || null,
		p_timezone: data.timezone || null,
		p_is_public: true, // Default to public
		p_slug: null, // Let the function generate the slug
	})

	if (rpcError) throw rpcError
	if (!result) throw new NotFoundError()

	// The RPC returns an array, get the first result
	return result[0]
}

type UpdateLocationData = {
	name: string
	kind: (typeof LOCATION_KINDS)[number]
	timezone?: string
	code?: string
}

export async function updateLocationRepo(
	locationId: LocationId,
	data: UpdateLocationData
): Promise<LocationRow & { party?: { slug: string } }> {
	const supabase = await createClient()

	// Update the location
	const { data: updatedLocation, error: updateError } = await supabase
		.from('locations')
		.update({
			name: data.name,
			kind: data.kind,
			timezone: data.timezone,
			code: data.code,
			updated_at: new Date().toISOString(),
		})
		.eq('party_id', locationId)
		.select(
			`
			*,
			party!party_id (
				slug
			)
		`
		)
		.maybeSingle()

	if (updateError) throw updateError
	if (!updatedLocation) throw new NotFoundError()

	return updatedLocation
}

export async function deleteLocationRepo(locationId: LocationId): Promise<void> {
	const supabase = await createClient()

	// First check if location exists
	const { data: existingLocation, error: checkError } = await supabase
		.from('locations')
		.select('party_id')
		.eq('party_id', locationId)
		.maybeSingle()

	if (checkError) throw checkError
	if (!existingLocation) throw new NotFoundError()

	// Delete the party (which cascades to delete the location and all related data)
	const { error: deleteError } = await supabase.from('party').delete().eq('id', locationId)

	if (deleteError) throw deleteError
}
