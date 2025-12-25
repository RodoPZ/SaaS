import { listLocationsAction } from '@/app/orgs/[orgSlug]/locations/actions'
import { isSuperAdmin } from '@/lib/shared/casl/buildAbility.server'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveOrgIdBySlug, resolveUserIdBySlug } from '@/lib/shared/resolvers'
import { notFound } from 'next/navigation'
import { createRoleAction, deleteUserLocationAssignmentAction, listPermissionsAction, listRolesAction } from './actions'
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

	if (locations.error || userRoles.error || roles.error || permissions.error) {
		if (
			locations.error?.code === ERROR_CODES.NOT_FOUND ||
			userRoles.error?.code === ERROR_CODES.NOT_FOUND ||
			roles.error?.code === ERROR_CODES.NOT_FOUND ||
			permissions.error?.code === ERROR_CODES.NOT_FOUND
		) {
			return notFound()
		}
		throw new Error(
			locations.error?.message || userRoles.error?.message || roles.error?.message || permissions.error?.message
		)
	}

	const locationsData = locations.data
	const userRolesData = userRoles.data
	const rolesData = roles.data
	const permissionsData = permissions.data

	return (
		<PermissionsUI
			locations={locationsData}
			userRoles={userRolesData}
			allAvailableRoles={rolesData}
			permissions={permissionsData}
			userId={userId}
			userIsSuperAdmin={userIsSuperAdmin}
			createRole={createRoleAction}
			deleteUserLocationAssignment={deleteUserLocationAssignmentAction}
		/>
	)
}
