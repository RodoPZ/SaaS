// lib/locations/locations.dal.ts
import { LOCATION_KINDS, LocationId } from '@/lib/locations/locations.dtos'
import { OrganizationId } from '@/lib/organizations/organizations.dtos'
import { createClient } from '@/lib/shared/supabase/server'
import type { Database } from '@/lib/shared/types/database'

type LocationRow = Database['public']['Tables']['locations']['Row']
type CreateLocationRow = Database['public']['Functions']['create_location']['Returns'][number]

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

export async function showLocationRepo(
	locationId: LocationId
): Promise<(LocationRow & { party?: { slug: string } }) | null> {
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

	return location ?? null
}

type CreateLocationData = {
	name: string
	kind: (typeof LOCATION_KINDS)[number]
	timezone?: string
	code?: string
}

export async function createLocationRepo(
	orgId: OrganizationId,
	data: CreateLocationData
): Promise<CreateLocationRow | null> {
	const supabase = await createClient()

	const { data: result, error: rpcError } = await supabase.rpc('create_location', {
		p_org_party_id: orgId,
		p_name: data.name,
		p_kind: data.kind,
		p_code: data.code ?? null,
		p_timezone: data.timezone ?? null,
		p_is_public: true,
		p_slug: null,
	})

	if (rpcError) throw rpcError

	if (!result || result.length === 0) return null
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
): Promise<(LocationRow & { party?: { slug: string } }) | null> {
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
	return updatedLocation ?? null
}

export async function deleteLocationRepo(locationId: LocationId): Promise<{ deleted: boolean }> {
	const supabase = await createClient()

	// Delete party row; FK cascade deletes locations row.
	const { data: deletedRows, error: deleteError } = await supabase
		.from('party')
		.delete()
		.eq('id', locationId)
		.select('id') // return deleted rows so we can know if it deleted anything

	if (deleteError) throw deleteError

	return { deleted: (deletedRows?.length ?? 0) > 0 }
}
