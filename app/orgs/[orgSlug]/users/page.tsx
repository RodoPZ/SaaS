import { UsersTable } from '@/components/users/table'
import { resolveOrgIdBySlug } from '@/lib/resolvers'
import { listUsers } from './actions'

export default async function Page({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params

	// Resolve org slug to org ID on server side
	const orgId = await resolveOrgIdBySlug(orgSlug)

	const users = await listUsers(orgId)

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">Users</h2>
				<p className="leading-7 ">You can manage your users here.</p>
			</div>
			<UsersTable users={users} />
		</div>
	)
}
