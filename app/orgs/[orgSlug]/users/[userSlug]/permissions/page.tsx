import { isSuperAdmin } from '@/lib/casl/buildAbility.server'
import { listLocationsAction } from '@/lib/locations/locations.actions'
import {
	createRoleAction,
	deleteUserLocationAssignmentAction,
	listPermissionsAction,
	listRolesAction,
} from '@/lib/permissions/permissions.actions'
import { resolveOrgIdBySlug, resolveUserIdBySlug } from '@/lib/resolvers'
import { PermissionsUI } from './permissions-ui'

export default async function Page({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const { orgSlug, userSlug } = await params

	// Resolve slugs to IDs on server side
	const [orgId, userId] = await Promise.all([resolveOrgIdBySlug(orgSlug), resolveUserIdBySlug(userSlug)])

	// Fetch locations, roles, permissions, and user-specific roles with locations
	const [locations, userRoles, roles, permissions, userIsSuperAdmin] = await Promise.all([
		listLocationsAction(orgId),
		listRolesAction({ orgId, userId, params: { includeFields: { permissions: true } } }),
		listRolesAction({ orgId, params: { includeFields: { permissions: true } } }),
		listPermissionsAction(),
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
			createRole={createRoleAction}
			deleteUserLocationAssignment={deleteUserLocationAssignmentAction}
		/>
	)
}
