import { getUserBySlug } from '@/app/orgs/[orgSlug]/users/actions'
import { EditUserForm } from './edit-user-form'

export default async function EditUserPage({ params }: { params: Promise<{ orgSlug: string; userSlug: string }> }) {
	const resolvedParams = await params
	const { userSlug, orgSlug } = resolvedParams
	const user = await getUserBySlug(userSlug)

	if (!user) {
		return <div>User not found</div>
	}

	return <EditUserForm user={user} orgSlug={orgSlug} userSlug={userSlug} />
}
