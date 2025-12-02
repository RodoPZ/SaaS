import { createLocationSafe } from '@/app/orgs/[orgSlug]/locations/actions'
import { LocationForm } from '@/components/locations/location-form'
import { getAbilityFor } from '@/lib/casl/buildAbility.server'
import { resolveOrgIdBySlug } from '@/lib/resolvers'
import { ForbiddenError } from '@casl/ability'

export default async function AddLocationPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const ability = await getAbilityFor()
	ForbiddenError.from(ability).throwUnlessCan('write', 'location')

	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	return <LocationForm orgId={orgId} orgSlug={orgSlug} createLocation={createLocationSafe} />
}
