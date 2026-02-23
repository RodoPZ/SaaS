import { LocationForm } from '@/components/locations/location-form'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { ForbiddenError } from '@casl/ability'
import { createLocationAction } from '../actions'

export default async function AddLocationPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const ability = await getAbilityFor(orgId)
	ForbiddenError.from(ability).throwUnlessCan('write', 'location')

	return <LocationForm orgId={orgId} orgSlug={orgSlug} createLocation={createLocationAction} />
}
