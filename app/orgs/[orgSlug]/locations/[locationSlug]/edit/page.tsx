import { LocationForm } from '@/components/locations/location-form'
import { resolveLocationIdBySlug, resolveOrgIdBySlug } from '@/lib/resolvers'
import { notFound } from 'next/navigation'
import { showLocation } from '../../actions'

export default async function EditLocationPage({
	params,
}: {
	params: Promise<{ orgSlug: string; locationSlug: string }>
}) {
	const resolvedParams = await params
	const { orgSlug, locationSlug } = resolvedParams

	const [orgId, locationId] = await Promise.all([resolveOrgIdBySlug(orgSlug), resolveLocationIdBySlug(locationSlug)])

	const location = await showLocation(locationId)

	if (!location) return notFound()

	return <LocationForm orgId={orgId} orgSlug={orgSlug} location={location} />
}
