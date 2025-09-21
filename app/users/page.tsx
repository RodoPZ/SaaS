import { UsersTable } from '@/components/users/table'
import { getMyOrganizations } from '../organizations/actions'
import { getUsers } from './actions'

export default async function Page() {
	const organizations = await getMyOrganizations()
	const currentOrg = organizations[0] // Use the first organization

	if (!currentOrg) {
		throw new Error('No organization found for user. This should never happen - please contact support.')
	}

	const users = await getUsers(currentOrg.id)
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
