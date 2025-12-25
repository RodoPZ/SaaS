import { showUserAction, updateUserAction } from '@/app/orgs/[orgSlug]/users/actions'
import { EditUserForm } from '@/components/users/edit-user-form'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveUserIdBySlug } from '@/lib/shared/resolvers'
import { notFound } from 'next/navigation'

export default async function EditUserPage({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const resolvedParams = await params
	const { userSlug, orgSlug } = resolvedParams

	// Resolve user slug to user ID on server side
	const userId = await resolveUserIdBySlug(userSlug)
	const user = await showUserAction(userId)

	if (user.error) {
		if (user.error.code === ERROR_CODES.NOT_FOUND) {
			return notFound()
		}
		throw new Error(user.error.message)
	}

	return <EditUserForm user={user.data} orgSlug={orgSlug} userSlug={userSlug} updateUser={updateUserAction} />
}
