import { getUserById } from '@/app/orgs/[orgSlug]/users/actions'
import { resolveUserIdBySlug } from '@/lib/resolvers'
import { EditUserForm } from './edit-user-form'

export default async function EditUserPage({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const resolvedParams = await params
	const { userSlug, orgSlug } = resolvedParams

	// Resolve user slug to user ID on server side
	const userId = await resolveUserIdBySlug(userSlug)

	const user = await getUserById(userId)

	if (!user) {
		return <div>User not found</div>
	}

	return <EditUserForm user={user} orgSlug={orgSlug} userSlug={userSlug} />
}
