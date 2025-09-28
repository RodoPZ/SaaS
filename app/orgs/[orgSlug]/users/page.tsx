import { UsersTable } from '@/components/users/table'
import { getOrganizationBySlug } from '../../actions'
import { getUsers } from './actions'

export default async function Page({ params }: { params: { orgSlug: string } }) {
	const { orgSlug } = await params
	const org = await getOrganizationBySlug(orgSlug)

	const users = await getUsers(org.id)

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
