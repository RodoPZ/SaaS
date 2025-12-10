import { listLocations } from '@/app/orgs/[orgSlug]/locations/actions'
import { isSuperAdmin } from '@/lib/casl/buildAbility.server'
import { resolveOrgIdBySlug, resolveUserIdBySlug } from '@/lib/resolvers'
import { createRoleSafe, deleteUserLocationAssignmentSafe, listPermissions, listRoles } from './actions'
import { PermissionsUI } from './permissions-ui'

export default async function Page({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const { orgSlug, userSlug } = await params

	// Resolve slugs to IDs on server side
	const [orgId, userId] = await Promise.all([resolveOrgIdBySlug(orgSlug), resolveUserIdBySlug(userSlug)])

	// Fetch locations, roles, permissions, and user-specific roles with locations
	const [locations, userRoles, roles, permissions, userIsSuperAdmin] = await Promise.all([
		listLocations(orgId),
		listRoles({ orgId, userId, params: { includeFields: { permissions: true } } }),
		listRoles({ orgId, params: { includeFields: { permissions: true } } }),
		listPermissions(),
		isSuperAdmin(),
	])

	return (
		<PermissionsUI
			locations={locations}
			userRoles={userRoles}
			allAvailableRoles={roles}
			permissions={permissions}
			userId={userId}
			userIsSuperAdmin={userIsSuperAdmin}
			createRole={createRoleSafe}
			deleteUserLocationAssignment={deleteUserLocationAssignmentSafe}
		/>
	)
}
