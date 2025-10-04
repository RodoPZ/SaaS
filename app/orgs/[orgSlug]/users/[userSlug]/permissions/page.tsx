import { getLocationsByOrgId } from '@/app/orgs/[orgSlug]/locations/actions'
import { resolveOrgIdBySlug, resolveUserIdBySlug } from '@/lib/resolvers'
import { getAllPermissions, getRolesByOrganization, getUserRolesInOrganization } from './actions'
import { PermissionsUI } from './permissions-ui'

export default async function Page({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const { orgSlug, userSlug } = await params

	// Resolve slugs to IDs on server side
	const [orgId, userId] = await Promise.all([resolveOrgIdBySlug(orgSlug), resolveUserIdBySlug(userSlug)])

	// Fetch locations, roles, permissions, and user-specific roles with locations
	const [locations, roles, permissions, userRoles] = await Promise.all([
		getLocationsByOrgId(orgId),
		getRolesByOrganization(orgId, true), // Include system roles for role selection
		getAllPermissions(),
		getUserRolesInOrganization(userId, orgId), // User roles with location assignments
	])

	return (
		<PermissionsUI
			locations={locations}
			roles={roles}
			permissions={permissions}
			userId={userId}
			orgId={orgId}
			userRoles={userRoles}
		/>
	)
}
