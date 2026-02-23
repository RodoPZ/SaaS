import { LocationForm } from '@/components/locations/location-form'
import { getAbilityFor } from '@/lib/shared/casl/buildAbility.server'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveLocationIdBySlug, resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { ForbiddenError } from '@casl/ability'
import { notFound } from 'next/navigation'
import { showLocationAction, updateLocationAction } from '../../actions'

export default async function EditLocationPage({
	params,
}: {
	params: Promise<{ orgSlug: string; locationSlug: string }>
}) {
	const resolvedParams = await params
	const { orgSlug, locationSlug } = resolvedParams

	const [orgId, locationId] = await Promise.all([resolveOrgIdBySlug(orgSlug), resolveLocationIdBySlug(locationSlug)])

	const ability = await getAbilityFor(orgId, locationId)
	ForbiddenError.from(ability).throwUnlessCan('write', { __type: 'location', locationId })

	const location = await showLocationAction({ orgId, locationId })

	if (location.error) {
		if (location.error.code === ERROR_CODES.NOT_FOUND) {
			return notFound()
		}
		throw new Error(location.error.message)
	}

	return <LocationForm orgId={orgId} orgSlug={orgSlug} location={location.data} updateLocation={updateLocationAction} />
}
