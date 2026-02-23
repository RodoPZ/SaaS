import { showUserAction, updateUserAction } from '@/app/orgs/[orgSlug]/users/actions'
import { EditUserForm } from '@/components/users/edit-user-form'
import { resolveOrgIdBySlug, resolveUserIdBySlug } from '@/lib/shared/resolvers'

export default async function EditUserPage({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const resolvedParams = await params
	const { userSlug, orgSlug } = resolvedParams

	// Resolve user slug to user ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)
	const userId = await resolveUserIdBySlug(userSlug)
	const user = await showUserAction(userId)

	if (user.error) {
		throw new Error(user.error.message)
	}

	return (
		<EditUserForm user={user.data} orgSlug={orgSlug} orgId={orgId} userSlug={userSlug} updateUser={updateUserAction} />
	)
}
