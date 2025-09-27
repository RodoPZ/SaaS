import { getLocationsByOrgSlug } from './actions'
import { PermissionsUI } from './permissions-ui'

export default async function Page({ params }: { params: Promise<{ orgId: string; userSlug: string }> }) {
	const { orgId } = await params

	// Fetch locations for the organization
	const locations = await getLocationsByOrgSlug(orgId)

	return <PermissionsUI locations={locations} />
}
