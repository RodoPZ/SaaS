import { getUsers } from '@/app/orgs/[orgId]/users/actions'
import { getMyOrganizations } from '@/app/orgs/actions'

export default async function UserPage({ params }: { params: { slug: string } }) {
	const organizations = await getMyOrganizations()
	const currentOrg = organizations[0] // Use the first organization

	if (!currentOrg) {
		throw new Error('No organization found for user. This should never happen - please contact support.')
	}

	const users = await getUsers(currentOrg.id)
	const user = users.find((u) => u.id === params.slug) // Using ID instead of slug

	if (!user) {
		return <div>User not found</div>
	}

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<h2 className="scroll-m-20 text-3xl font-semibold tracking-tight first:mt-0">{user.name}</h2>
				<p className="leading-7">User details and information.</p>
			</div>

			<div className="space-y-2">
				<h3 className="text-lg font-semibold">User Information</h3>
				<div className="space-y-1">
					<p>
						<strong>User ID:</strong> {user.id}
					</p>
					<p>
						<strong>Name:</strong> {user.name}
					</p>
				</div>
			</div>
		</div>
	)
}
