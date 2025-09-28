import { AddLocationForm } from '@/app/orgs/[orgSlug]/locations/new/add-location-form'
import { resolveOrgIdBySlug } from '@/lib/resolvers'

export default async function AddLocationPage({ params }: { params: Promise<{ orgSlug: string }> }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	return <AddLocationForm orgId={orgId} orgSlug={orgSlug} />
}
