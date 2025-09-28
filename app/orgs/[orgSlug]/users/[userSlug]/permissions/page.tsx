import { resolveOrgIdBySlug } from '@/lib/resolvers'
import { getLocationsByOrgId } from './actions'
import { PermissionsUI } from './permissions-ui'

export default async function Page({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	// Fetch locations for the organization
	const locations = await getLocationsByOrgId(orgId)

	return <PermissionsUI locations={locations} />
}
