import { UsersTable } from '@/components/users/table'
import { ERROR_CODES } from '@/lib/shared/errors'
import { resolveOrgIdBySlug } from '@/lib/shared/resolvers'
import { createClient } from '@/lib/shared/supabase/server'
import { notFound } from 'next/navigation'
import { listUsersAction } from './actions'

export default async function Page({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const users = await listUsersAction(orgId)
	if (users.error) {
		if (users.error.code === ERROR_CODES.NOT_FOUND) {
			return notFound()
		}
		throw new Error(users.error.message)
	}

	// Get current user ID
	const supabase = await createClient()
	const { data: auth } = await supabase.auth.getUser()
	const currentUserId = auth?.user?.id

	// Sort users so current user is always at the top
	const sortedUsers = [...users.data].sort((a, b) => {
		if (a.id === currentUserId) return -1
		if (b.id === currentUserId) return 1
		return 0
	})

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Users</h2>
				<p className="leading-7 ">You can manage your users here.</p>
			</div>
			<UsersTable users={sortedUsers} currentUserId={currentUserId} />
		</div>
	)
}
