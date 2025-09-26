import { getUserBySlug } from '@/app/orgs/[orgId]/users/actions'
import { EditUserForm } from './edit-user-form'

export default async function EditUserPage({ params }: { params: Promise<{ orgId: string; userSlug: string }> }) {
	const resolvedParams = await params
	const { userSlug, orgId } = resolvedParams
	const user = await getUserBySlug(userSlug)

	if (!user) {
		return <div>User not found</div>
	}

	return <EditUserForm user={user} orgId={orgId} userSlug={userSlug} />
}
