import { showUserAction, updateUserAction } from '@/app/orgs/[orgSlug]/users/actions'
import { resolveUserIdBySlug } from '@/lib/shared/resolvers'
import { EditUserForm } from './edit-user-form'

export default async function EditUserPage({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const resolvedParams = await params
	const { userSlug, orgSlug } = resolvedParams

	// Resolve user slug to user ID on server side
	const userId = await resolveUserIdBySlug(userSlug)
	const user = await showUserAction(userId)

	return <EditUserForm user={user} orgSlug={orgSlug} userSlug={userSlug} updateUser={updateUserAction} />
}
