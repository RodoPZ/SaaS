import { LocationForm } from '@/components/locations/location-form'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { ForbiddenError } from '@casl/ability'
import { createLocationAction } from '../actions'

export default async function AddLocationPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const ability = await getAbilityFor()
	ForbiddenError.from(ability).throwUnlessCan('write', 'location')

	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	return <LocationForm orgId={orgId} orgSlug={orgSlug} createLocation={createLocationAction} />
}
