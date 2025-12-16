import { LocationForm } from '@/components/locations/location-form'
import { getAbilityFor } from '@/lib/casl/buildAbility.server'
import { showLocationAction, updateLocationAction } from '@/lib/locations/locations.actions'
import { resolveLocationIdBySlug, resolveOrgIdBySlug } from '@/lib/resolvers'
import { ForbiddenError } from '@casl/ability'

export default async function EditLocationPage({
	params,
}: {
	params: Promise<{ orgSlug: string; locationSlug: string }>
}) {
	const resolvedParams = await params
	const { orgSlug, locationSlug } = resolvedParams

	const [orgId, locationId] = await Promise.all([resolveOrgIdBySlug(orgSlug), resolveLocationIdBySlug(locationSlug)])

	const ability = await getAbilityFor()
	ForbiddenError.from(ability).throwUnlessCan('write', 'location', locationId)

	const location = await showLocationAction(locationId)

	return <LocationForm orgId={orgId} orgSlug={orgSlug} location={location} updateLocation={updateLocationAction} />
}
