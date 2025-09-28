import { getLocationsByOrgSlug } from './actions'
import { PermissionsUI } from './permissions-ui'

export default async function Page({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const { orgSlug } = await params

	// Fetch locations for the organization
	const locations = await getLocationsByOrgSlug(orgSlug)

	return <PermissionsUI locations={locations} />
}
