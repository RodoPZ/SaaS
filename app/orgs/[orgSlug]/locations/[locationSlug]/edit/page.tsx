import { LocationForm } from '@/components/locations/location-form'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { resolveLocationIdBySlug, resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { ForbiddenError } from '@casl/ability'
import { showLocationAction, updateLocationAction } from '../../actions'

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
